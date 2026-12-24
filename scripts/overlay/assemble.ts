import { createHash } from "node:crypto";
import { geoArea, geoContains, geoDistance, geoInterpolate } from "d3-geo";

export type Point = [number, number];
type Evidence = { name_ko: string; source: string };
export type Anchor =
  | ({
      kind: "island";
      layer?: "land";
      index: number;
      sha256: string;
    } & Evidence)
  | ({ kind: "place"; wikidata: string } & Evidence)
  | ({ kind: "river"; name_en: string; ne_id?: string | number } & Evidence)
  | ({ kind: "coast" } & Partial<Evidence>)
  | { kind: "gap"; note: string };
export type Layers = {
  rivers: { name_en: string; ne_id: number | string; lines: Point[][] }[];
  coasts: Point[][];
  land?: Point[][][];
};
type Segment = {
  anchor: number;
  start: number;
  end: number;
  unsupported: boolean;
};
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
function length(path: Point[]) {
  let sum = 0;
  for (let i = 1; i < path.length; i++)
    sum += geoDistance(path[i - 1], path[i]);
  return sum;
}

// Project in a local equirectangular plane. Fractional vertex indices
// preserve the order of two projections on the same edge.
function project([x, y]: Point, lines: Point[][]) {
  const scale = Math.cos((y * Math.PI) / 180) ** 2;
  let best = Infinity;
  let hit: { line: Point[]; index: number; point: Point } | undefined;
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i],
        b = line[i + 1];
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      const norm = dx * dx * scale + dy * dy;
      if (!norm) continue;
      const t = Math.max(
        0,
        Math.min(1, ((x - a[0]) * dx * scale + (y - a[1]) * dy) / norm),
      );
      const u = a[0] + dx * t,
        v = a[1] + dy * t;
      const d = (x - u) ** 2 * scale + (y - v) ** 2;
      if (d < best) {
        best = d;
        hit = { line, index: i + t, point: t === 0 ? a : t === 1 ? b : [u, v] };
      }
    }
  }
  if (!hit) throw new Error("No usable line");
  return hit;
}

export function sliceLine(
  from: Point,
  to: Point,
  lines: Point[][],
  coast = false,
) {
  const a = project(from, lines),
    b = project(to, lines);
  if (a.line !== b.line)
    throw new Error(
      "Neighbours project onto different " +
        (coast ? "coastline" : "river") +
        " pieces",
    );
  const reverse = a.index > b.index;
  const [lo, hi] = reverse ? [b, a] : [a, b];
  const line = a.line;
  let path = [
    lo.point,
    ...line.slice(Math.floor(lo.index) + 1, Math.ceil(hi.index)),
    hi.point,
  ];
  if (coast && same(line[0], line[line.length - 1])) {
    const around = [
      hi.point,
      ...line.slice(Math.floor(hi.index) + 1, -1),
      ...line.slice(0, Math.ceil(lo.index)),
      lo.point,
    ];
    if (length(around) < length(path)) path = around.reverse();
  }
  if (same(lo.point, hi.point)) throw new Error("Coincident projections");
  return reverse ? path.reverse() : path;
}

function join(a: Point, b: Point) {
  const interpolate = geoInterpolate(a, b);
  const steps = Math.ceil((geoDistance(a, b) * 180) / Math.PI / 0.25);
  const path = [a];
  for (let i = 1; i < steps; i++) path.push(interpolate(i / steps));
  return [...path, b];
}

export function assemble(
  anchors: Anchor[],
  places: Record<string, Point>,
  layers: Layers,
) {
  const n = anchors.length;
  if (n === 2 && anchors[0].kind === "island" && anchors[1].kind === "coast") {
    const { index, sha256 } = anchors[0];
    const polygon = layers.land?.[index];
    const ring =
      anchors[0].layer === "land"
        ? polygon?.length === 1
          ? polygon[0]
          : undefined
        : layers.coasts[index];
    if (
      !ring ||
      ring.length < 4 ||
      !same(ring[0], ring[ring.length - 1]) ||
      createHash("sha256").update(JSON.stringify(ring)).digest("hex") !== sha256
    )
      throw new Error("Missing or changed island contour");
    return {
      ring,
      segments: [
        { anchor: 1, start: 0, end: ring.length - 1, unsupported: false },
      ],
      unsupportedShare: 0,
    };
  }
  // A lone place locates an island. It is not a boundary vertex.
  if (n === 2 && anchors[0].kind === "place" && anchors[1].kind === "coast") {
    const location = point(0);
    const { line: ring } = project(location, layers.coasts);
    if (ring.length < 4 || !same(ring[0], ring[ring.length - 1]))
      throw new Error("Island needs a closed coastline");
    // D3 interprets the opposite winding as the complement of the island.
    const polygon = { type: "Polygon" as const, coordinates: [ring] };
    if (geoArea(polygon) > 2 * Math.PI)
      polygon.coordinates = [ring.slice().reverse()];
    if (!geoContains(polygon, location))
      throw new Error("Island place must be inside the nearest coastline");
    return {
      ring,
      segments: [
        { anchor: 1, start: 0, end: ring.length - 1, unsupported: false },
      ],
      unsupportedShare: 0,
    };
  }
  if (n < 3) throw new Error("Need at least three anchors");
  for (const a of anchors)
    if (!["place", "river", "coast", "gap"].includes(a.kind))
      throw new Error("Unknown anchor kind: " + a.kind);
  for (const [i, a] of anchors.entries()) {
    if (a.kind !== "place" && anchors[(i + 1) % n].kind !== "place")
      throw new Error("Each river, coast or gap needs a place on both sides");
  }
  function point(i: number) {
    const a = anchors[i];
    if (a.kind !== "place" || !places[a.wikidata])
      throw new Error("Missing place at anchor " + i);
    return places[a.wikidata];
  }
  const first = anchors.findIndex((a) => a.kind === "place");
  const ring = [point(first)];
  const segments: Segment[] = [];
  let total = 0,
    unsupportedLength = 0;
  function append(path: Point[], anchor: number, unsupported: boolean) {
    const distance = length(path);
    if (!distance) return;
    const start = ring.length - 1;
    for (let i = 1; i < path.length; i++) ring.push(path[i]);
    segments.push({ anchor, start, end: ring.length - 1, unsupported });
    total += distance;
    if (unsupported) unsupportedLength += distance;
  }
  for (let offset = 0; offset < n; offset++) {
    const i = (first + offset) % n;
    if (anchors[i].kind !== "place") continue;
    const from = point(i);
    const j = (i + 1) % n;
    const a = anchors[j];
    const to = point(a.kind === "place" ? j : (j + 1) % n);
    if (a.kind === "gap" || a.kind === "place") {
      append(join(from, to), j, true);
      continue;
    }
    let lines = layers.coasts;
    if (a.kind === "river") {
      const matches = layers.rivers.filter(
        (r) =>
          r.name_en === a.name_en &&
          (a.ne_id === undefined || r.ne_id === a.ne_id),
      );
      if (matches.length !== 1)
        throw new Error(
          `Expected one river for ${a.name_en}, matching ne_id: ${matches.map((r) => r.ne_id).join(", ") || "none"}`,
        );
      lines = matches[0].lines;
    }
    const path = sliceLine(from, to, lines, a.kind === "coast");
    append(join(from, path[0]), j, true);
    append(path, j, false);
    append(join(path[path.length - 1], to), j, true);
  }
  if (!total || ring.length < 4) throw new Error("Degenerate ring");
  return { ring, segments, unsupportedShare: unsupportedLength / total };
}
