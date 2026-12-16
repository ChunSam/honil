import { outlets } from "./coastal-tiles.ts";
import type { MultiPolygon } from "polygon-clipping";
import { coastGrid } from "./world-coast.ts";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { FeatureCollection } from "geojson";
import mapshaper from "mapshaper";
import { fetchSource } from "./fetch-source.ts";

const commit = "ca96624a56bd078437bca8184e78163e5039ad19";
const filename = "ne_10m_land.geojson";

const simplify =
  "-i land.geojson -simplify dp interval=6km -filter remove-empty";

export async function landTopology(land: FeatureCollection) {
  const result = await mapshaper.applyCommands(
    simplify + " -o format=topojson quantization=1000000 drop-table",
    { "land.geojson": land },
  );
  return JSON.parse(result["land.json"]);
}

export const landSource = `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${commit}/geojson/${filename}`;
export async function detailedLand(): Promise<
  FeatureCollection<import("geojson").Polygon | import("geojson").MultiPolygon>
> {
  const path = await fetchSource({
    commit,
    filename,
    directory: join(import.meta.dirname, "../data-raw/naturalearth/land"),
    url: landSource,
    sha256: "1ac90796408bc6ad6911d69448485d3c4dbf2190370080368a09976e1c9f7416",
  });
  return JSON.parse(await readFile(path, "utf8"));
}
export function overviewRing(
  ring: MultiPolygon[number][number],
  retained: Set<string>,
  regions: number[][],
) {
  const keep = ring.filter(
    ([x, y]) =>
      retained.has(x + "," + y) ||
      regions.some(([w, s, e, n]) => x >= w && x <= e && y >= s && y <= n),
  );
  if (!keep.length) return [];
  // A small island dropped altogether by simplification has no anchors
  // outside the outlet window. Keep it intact instead of cutting it off.
  if (!keep.some((p) => retained.has(p.join()))) return ring;
  // Mapshaper can rotate a closed ring and omit its original start.
  if (keep[0] !== ring[0]) keep.push(keep[0]);
  return keep;
}

if (import.meta.main) {
  const source = await detailedLand();
  const land = await landTopology(structuredClone(source));
  const output = join(import.meta.dirname, "../public/data/base");
  await mkdir(output, { recursive: true });
  const json = JSON.stringify(land);
  await writeFile(join(output, "land.topojson"), json);
  const polygons = (collection: typeof source) =>
    collection.features.flatMap(({ geometry: g }) =>
      g.type === "Polygon" ? [g.coordinates] : g.coordinates,
    ) as MultiPolygon;
  // Use unquantized coordinates to identify Mapshaper's retained vertices.
  // Keep the source shoreline in outlet regions, joining it to the overview
  // along the original rings instead of splicing rectangular mesh patches.
  const result = await mapshaper.applyCommands(
    simplify + " -o format=geojson overview.geojson",
    {
      "land.geojson": structuredClone(source),
    },
  );
  const retained = new Set(
    polygons(JSON.parse(result["overview.geojson"]))
      .flat(2)
      .map((p) => p.join()),
  );
  const regions = Object.values(outlets).map((o) => o.bounds);
  const original = polygons(source);
  const simplified: MultiPolygon = [];
  for (const poly of original) {
    const rings = poly.map((ring) => overviewRing(ring, retained, regions));
    if (rings[0].length >= 4)
      simplified.push(rings.filter((r) => r.length >= 4));
  }
  const overview = coastGrid(simplified);
  const full = coastGrid(original);
  const detail: number[] = [];
  const dir = join(output, "coast");
  await mkdir(dir, { recursive: true });
  for (const [id, tile] of full.entries()) {
    if (typeof tile === "number") {
      overview[id] = tile;
      continue;
    }
    detail.push(id);
    await writeFile(join(dir, id + ".json"), JSON.stringify(tile));
  }
  await writeFile(
    join(output, "coast.json"),
    JSON.stringify({ overview, detail }),
  );
  console.log("Detailed coastal tiles", detail.length);
  console.log(`land.topojson: ${Buffer.byteLength(json)} bytes`);
}
