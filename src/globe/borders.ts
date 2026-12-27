import { easternNotes } from "../data/roman-islands.ts";
import { beforeDetours } from "../data/coast-detours.ts";
import { covers, fittedBaseSegments, splitEdges } from "../data/merge.ts";
import { geoLength } from "d3-geo";
import type { PolityFeature } from "../data/loader";
import type { Position } from "geojson";

export type BorderPath = { points: Position[]; dashed: boolean };

// Outlines that were fitted offline bring their lines along. The searches
// below compare exact points, which stored outlines do not keep.
const fitted = new WeakMap<PolityFeature["geometry"], BorderPath[]>();
export const setFittedLines = (
  g: PolityFeature["geometry"],
  lines: BorderPath[],
) => fitted.set(g, lines);

export function borderPaths(f: PolityFeature): BorderPath[] {
  const known = fitted.get(f.geometry);
  if (known) return known.map((path) => ({ ...path }));
  const paths = evidencePaths(f);
  const before = beforeDetours(f.geometry);
  if (!paths.length || !before) return paths;
  // The lines were made along the outline before the coast moved. Take away
  // the stretches that it left and draw the new coast.
  const rings = (g: PolityFeature["geometry"]) =>
    g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
  const old = rings(before),
    now = rings(f.geometry);
  const gone = without(old, now),
    fresh = without(now, old);
  return [
    ...paths.flatMap(({ points, dashed }) =>
      without([points], gone, true).map((points) => ({ points, dashed })),
    ),
    ...without(
      fresh,
      paths.map(({ points }) => points),
    ).map((points) => ({ points, dashed: false })),
  ];
}
// The stretches of these lines that are not edges of the others.
function without(lines: Position[][], others: Position[][], along = false) {
  const key = (a: Position, b: Position) =>
    [a.join(), b.join()].sort().join("|");
  const edges = new Set(
    others.flatMap((r) => r.slice(1).map((b, i) => key(r[i], b))),
  );
  const found: Position[][] = [];
  for (const line of lines) {
    let run: Position[] | undefined;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i];
      if (
        edges.has(key(a, b)) ||
        (along && covers(others, a as [number, number], b as [number, number]))
      ) {
        run = undefined;
        continue;
      }
      if (!run) found.push((run = [a]));
      run.push(b);
    }
  }
  return found;
}

function evidencePaths({
  geometry,
  properties: p,
}: PolityFeature): BorderPath[] {
  if (p.baseSegments) {
    const masks = easternNotes(p)
      .filter((r) => r.id.startsWith("later-") || r.id.startsWith("maritime-"))
      .map((r) => r.ring);
    const lines = masks.length
      ? fittedBaseSegments(geometry, p.baseSegments, masks)
      : p.baseSegments;
    return lines.map((points) => ({ points, dashed: false }));
  }
  if (p.source !== "overlay") return [];
  if (p.confidence === 1 && !p.clipOnly && !p.relabel) {
    if (geometry.type === "Polygon")
      return [{ points: geometry.coordinates[0], dashed: true }];
    // An island supplement must not change the mainland evidence style.
    if (easternNotes(p).length)
      return geometry.coordinates.map(([points]) => ({ points, dashed: true }));
  }
  if (!p.unsupportedSegments) return [];
  return [
    ...(p.supportedSegments ?? []).map((points) => ({ points, dashed: false })),
    ...p.unsupportedSegments.map((points) => ({ points, dashed: true })),
  ];
}

// globe.gl measures dash and gap as fractions of the whole path.
export function dashCount(points: Position[]) {
  const radians = geoLength({ type: "LineString", coordinates: points });
  return Math.max(3, Math.round((radians * 180) / Math.PI / 0.6));
}

// Each call receives one merged year. Keep the individual click targets and
// evidence styles, but replace both polygon strokes along shared edges.
export function exteriorBorders(features: PolityFeature[]) {
  const groups = new Map<string, PolityFeature[]>();
  const result = new Map<PolityFeature, BorderPath[]>();
  for (const f of features) {
    const id = f.properties.wikidata;
    if (!id || f.properties.group) continue;
    const group = groups.get(id) ?? [];
    group.push(f);
    groups.set(id, group);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const owners = new Map<string, PolityFeature>();
    const shared = new Set<string>();
    const paths = group.map((f) => {
      const styled = borderPaths(f);
      const g = f.geometry;
      const rings = g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
      return styled.length
        ? styled
        : rings.map((points) => ({ points, dashed: false }));
    });
    // A relabel cut may terminate in the middle of a base edge.
    const cuts = paths.flatMap((list, i) =>
      group[i].properties.relabel ? list.flatMap((path) => path.points) : [],
    );
    if (cuts.length)
      paths.forEach((list, i) => {
        if (!group[i].properties.relabel)
          for (const path of list) path.points = splitEdges(path.points, cuts);
      });
    const key = (a: Position, b: Position) =>
      [a.join(), b.join()].sort().join("|");
    paths.forEach((list, index) => {
      for (const { points } of list)
        for (let i = 1; i < points.length; i++) {
          const edge = key(points[i - 1], points[i]);
          const owner = owners.get(edge);
          if (owner && owner !== group[index]) shared.add(edge);
          owners.set(edge, group[index]);
        }
    });
    if (!shared.size) continue;
    paths.forEach((list, index) => {
      const visible: BorderPath[] = [];
      for (const { points, dashed } of list) {
        let run: Position[] | undefined;
        for (let i = 1; i < points.length; i++) {
          if (shared.has(key(points[i - 1], points[i]))) {
            run = undefined;
            continue;
          }
          if (!run) {
            run = [points[i - 1]];
            visible.push({ points: run, dashed });
          }
          run.push(points[i]);
        }
      }
      result.set(group[index], visible);
    });
  }
  return result;
}

export function contextPaths(parents: PolityFeature[]) {
  return parents.flatMap(({ geometry: g }) =>
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(
      ([points]) => ({ points, color: "#fff4bd", stroke: 2, dash: 1, gap: 0 }),
    ),
  );
}
