import { prepareGroups, type Links } from "./groups.ts";
import { feature } from "topojson-client";
import type { PolityFeature } from "../src/data/loader.ts";
import { polityId } from "./polity-id.ts";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Feature, Polygon, MultiPolygon } from "geojson";
import mapshaper from "mapshaper";
import type * as Topo from "topojson-specification";
import {
  computeEpochs,
  isActive,
  SLIDER_MIN_YEAR,
  SLIDER_MAX_YEAR,
} from "../src/data/epochs.ts";

type SourceFeature = Feature<
  Polygon | MultiPolygon,
  Links & {
    Type: string;
    Name: string;
    FromYear: number;
    ToYear: number;
    Wikidata?: string | null;
    Wikipedia: string;
  }
>;

// Cliopatria (commit 04b4e06) swaps the labels of these two outlines in
// 1895-1897: "Qajar Dynasty" holds the archipelago and "Dutch East Indies"
// holds Iran. Each outline matches the other name in the rows before and after.
// The parent "(Netherlands)", elsewhere the sum of its two members, holds Iran
// as well. https://github.com/Seshat-Global-History-Databank/cliopatria
type Labelled = {
  geometry: Polygon | MultiPolygon;
  properties: { Name: string; FromYear: number; ToYear: number };
};
export function restoreSwappedNames<T extends Labelled>(features: T[]): T[] {
  const row = (name: string) =>
    features.findIndex(
      ({ properties: p }) =>
        p.Name === name && p.FromYear <= 1895 && p.ToYear >= 1897,
    );
  const parts = ({ geometry: g }: T) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  const a = row("Qajar Dynasty"),
    b = row("Dutch East Indies");
  if (a < 0 || b < 0) return features;
  // Only a mislabelled "Qajar" outline reaches east of India.
  if (!parts(features[a]).some((p) => p[0].some(([x]) => x > 90)))
    return features;
  const out = [...features];
  out[a] = { ...features[a], properties: features[b].properties };
  out[b] = { ...features[b], properties: features[a].properties };
  const parent = row("(Netherlands)"),
    home = row("Netherlands");
  if (parent >= 0 && home >= 0)
    out[parent] = {
      ...features[parent],
      geometry: {
        type: "MultiPolygon",
        coordinates: [...parts(features[home]), ...parts(features[a])],
      },
    };
  return out;
}

// The tips of spikes where an outline of the same source release runs out and
// straight back, which draws a line across a neighbour. The Mughal one is
// 200 km long. Without its tip the outline follows the Afsharid border.
const spikes = [
  { name: "Mughal Empire", from: 1744, to: 1756, tip: [77.7545, 30.4548] },
  ...["(Holy Roman Empire)", "Holy Roman Empire Minor States"].map((name) => ({
    name,
    from: 1741,
    to: 1743,
    tip: [9.20343, 48.19175],
  })),
];
export function dropSpikes<T extends Labelled>(features: T[]): T[] {
  return features.map((f) => {
    const { Name, FromYear, ToYear } = f.properties;
    const spike = spikes.find(
      (s) => s.name === Name && FromYear <= s.to && ToYear >= s.from,
    );
    if (!spike) return f;
    const [x, y] = spike.tip;
    const clean = (rings: number[][][]) =>
      rings.map((ring) => {
        const kept = ring.filter(
          (p) => Math.abs(p[0] - x) > 1e-4 || Math.abs(p[1] - y) > 1e-4,
        );
        if (kept.length === ring.length) return ring;
        const [first] = kept,
          last = kept[kept.length - 1];
        return first[0] === last[0] && first[1] === last[1]
          ? kept
          : [...kept, first];
      });
    const g = f.geometry;
    const geometry =
      g.type === "Polygon"
        ? { ...g, coordinates: clean(g.coordinates) }
        : { ...g, coordinates: g.coordinates.map(clean) };
    return { ...f, geometry };
  });
}
export const correctSource = <T extends Labelled>(features: T[]) =>
  dropSpikes(restoreSwappedNames(features));

export function selectPolities(features: SourceFeature[]) {
  const rows = features.flatMap(({ geometry, properties: p }, row) => {
    if (p.Type !== "POLITY") return [];
    const wikidata = p.Wikidata ?? "";
    const id = polityId(p);
    return {
      type: "Feature" as const,
      geometry,
      properties: {
        row,
        id,
        name: p.Name,
        from: p.FromYear,
        to: p.ToYear,
        wikidata,
        wikipedia: p.Wikipedia,
      },
    };
  });

  const spans = new Map<string, { polityFrom: number; polityTo: number }>();
  for (const {
    properties: { id, from, to },
  } of rows) {
    const span = spans.get(id);
    spans.set(id, {
      polityFrom: Math.min(span?.polityFrom ?? from, from),
      polityTo: Math.max(span?.polityTo ?? to, to),
    });
  }
  return rows.map(({ properties, geometry, type }) => ({
    type,
    geometry,
    properties: { ...properties, ...spans.get(properties.id)! },
  }));
}

type Polity = ReturnType<typeof selectPolities>[number]["properties"];
type Shape = (Topo.Polygon | Topo.MultiPolygon) & { properties: Polity };

export function* partitionEpochs<T extends { from: number; to: number }>(
  ranges: T[],
) {
  for (const epoch of computeEpochs(ranges)) {
    const start = Math.max(epoch.start, SLIDER_MIN_YEAR);
    const end = Math.min(epoch.end, SLIDER_MAX_YEAR);
    if (start > end) continue;
    const active = ranges.filter(({ from, to }) => isActive(from, to, start));
    yield { start, end, file: `${start}.topojson`, active };
  }
}

export function epochTopology(
  source: Pick<Topo.Topology, "arcs" | "transform">,
  shapes: Shape[],
): Topo.Topology {
  const arcs: Topo.Arc[] = [];
  const indices = new Map<number, number>();
  function ring(ids: number[]) {
    return ids.map((id) => {
      // TopoJSON uses the bitwise complement for backwards traversal.
      const index = id < 0 ? ~id : id;
      let local = indices.get(index);
      if (local === undefined) {
        local = arcs.length;
        indices.set(index, local);
        arcs.push(source.arcs[index]);
      }
      return id < 0 ? ~local : local;
    });
  }
  const geometries = shapes.map((shape) =>
    shape.type === "Polygon"
      ? { ...shape, arcs: shape.arcs.map(ring) }
      : { ...shape, arcs: shape.arcs.map((polygon) => polygon.map(ring)) },
  );
  return {
    type: "Topology",
    transform: source.transform,
    arcs,
    objects: { polities: { type: "GeometryCollection", geometries } },
  };
}

// Keep every usable contour vertex. The same global grid applies to both
// sides of a frontier, without snapping unrelated states across centuries.
export async function polityTopology(
  features: ReturnType<typeof selectPolities>,
): Promise<Topo.Topology> {
  const output = await mapshaper.applyCommands(
    "-i polities.geojson no-topology -o format=topojson quantization=360000001",
    { "polities.geojson": { type: "FeatureCollection", features } },
  );
  return JSON.parse(output["polities.json"]);
}

async function loadPolities() {
  const path = join(
    import.meta.dirname,
    "../data-raw/cliopatria/cliopatria.geojson",
  );
  const raw = correctSource<SourceFeature>(
    JSON.parse(await readFile(path, "utf8")).features,
  );
  const features = selectPolities(raw);
  const links = raw.map((f) => f.properties);
  const topology = await polityTopology(features);
  const layer = topology.objects.polities;
  if (
    layer.type !== "GeometryCollection" ||
    layer.geometries.length !== features.length ||
    layer.geometries.some(
      (g) => g.type !== "Polygon" && g.type !== "MultiPolygon",
    )
  ) {
    throw new Error("Conversion lost polity geometry");
  }
  return { topology, links, shapes: layer.geometries as Shape[] };
}

// Other generators own land, coast tiles and seas under the same directory.
export function obsoleteEpochs(files: string[], epochs: { file: string }[]) {
  const active = new Set(epochs.map((epoch) => epoch.file));
  return files.filter(
    (file) => /^-?\d+\.topojson$/.test(file) && !active.has(file),
  );
}

async function main() {
  const { topology, shapes, links } = await loadPolities();
  const output = join(import.meta.dirname, "../public/data/base");
  await mkdir(output, { recursive: true });
  const epochs = [];
  const sizes = [];
  const ranges = shapes.map((shape) => ({
    shape,
    from: shape.properties.from,
    to: shape.properties.to,
  }));
  for (const { active, ...epoch } of partitionEpochs(ranges)) {
    const local = epochTopology(
      topology,
      active.map(({ shape }) => ({
        ...shape,
        properties: { ...shape.properties },
      })),
    );
    // topojson-client shares properties with the local topology. Keep the
    // original arcs for selected outlines and overlay recomputation.
    const collection = feature(
      local,
      local.objects.polities as Topo.GeometryCollection,
    );
    prepareGroups(collection.features as PolityFeature[], links, (message) =>
      console.warn(epoch.start, message),
    );
    const json = JSON.stringify(local);
    await writeFile(join(output, epoch.file), json);
    epochs.push(epoch);
    sizes.push(Buffer.byteLength(json));
  }
  await writeFile(join(output, "epochs.json"), JSON.stringify(epochs));
  for (const file of obsoleteEpochs(await readdir(output), epochs))
    await unlink(join(output, file));
  sizes.sort((a, b) => a - b);
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const n = sizes.length;
  console.log({
    epochs: n,
    averageBytes: total / n,
    medianBytes:
      (sizes[Math.floor((n - 1) / 2)] + sizes[Math.floor(n / 2)]) / 2,
    maxBytes: sizes.at(-1),
    totalBytes: total,
  });
}

if (import.meta.main) await main();
