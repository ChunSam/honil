import type { Polygon, MultiPolygon } from "geojson";
import { sameCoordinates } from "../data/ring-box.ts";

// In globe radii. Keep depth separation just above the chord error of
// one-degree facets. Labels and strokes share the same projection.
export const surface = {
  land: 0.0002,
  polity: 0.0004,
  overlay: 0.00054,
  path: 0.00059,
  // Cover polygon strokes (cap + 0.0001) and custom border paths at sea.
  ocean: 0.00069,
} as const;

// A sampled Delaunay cap may bridge a notch if an adjacent vertex is
// inside the circle with the long edge as diameter. Split that edge at
// the length of the shorter side. Also balance edges with more than a
// 2:1 length ratio where interior samples can leave a gap at a right angle.
function protectCorners(ring: number[][]) {
  const n = ring.length - 1;
  if (n < 3) return ring;
  let out: number[][] | undefined;
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[i + 1];
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const length2 = dx * dx + dy * dy;
    if (length2 > 4 || length2 < 1e-10) {
      out?.push(b);
      continue;
    }
    const cut = (p: number[], reverse = false) => {
      const x = p[0] - a[0],
        y = p[1] - a[1];
      const adjacent2 = reverse ? (x - dx) ** 2 + (y - dy) ** 2 : x * x + y * y;
      if (adjacent2 * 4 >= length2 && x * (x - dx) + y * (y - dy) >= 0)
        return 0;
      const ratio = Math.sqrt(adjacent2 / length2);
      return reverse ? 1 - ratio : ratio;
    };
    const t = cut(ring[(i + n - 1) % n]),
      u = cut(ring[(i + 2) % n], true);
    if (t || u) {
      out ??= ring.slice(0, i + 1);
      for (const k of new Set([Math.min(t, u), Math.max(t, u)])) {
        if (k > 1e-5 && k < 1 - 1e-5) out.push([a[0] + k * dx, a[1] + k * dy]);
      }
    }
    out?.push(b);
  }
  return out ?? ring;
}

// Delaunay triangles can bridge narrow straits as well as enclaves.
// Keep long sides sampled even on simple coastlines without holes.
function protectPolygon(poly: number[][][]) {
  const rings = poly.map(protectCorners);
  const spacing = rings.length > 1 ? 0.25 : 0.22;
  const sampled = rings.map((ring) =>
    ring.flatMap((p, i) => {
      if (!i) return [p];
      const a = ring[i - 1],
        dx = p[0] - a[0],
        dy = p[1] - a[1];
      const length = Math.hypot(dx, dy);
      if (length <= spacing || length > 180) return [p];
      const n = Math.ceil(length / spacing);
      const out = [];
      for (let j = 1; j < n; j++)
        out.push([a[0] + (dx * j) / n, a[1] + (dy * j) / n]);
      out.push(p);
      return out;
    }),
  );
  // A distant part of this ring or a different ring can pass close to an
  // edge. Split when another contour point lies inside its diameter disk.
  // Index new midpoints as well, so narrow channels stay open on both sides.
  // Each cell remembers the last pass that added a point to it.
  const grid = new Map<number, { xy: number[]; pass: number }>();
  let pass = 0;
  // Passes are numbered on from polygon to polygon in the shared marks.
  const first = (marked += 8);
  function add(p: number[]) {
    const key = cell(p[0]) * 1024 + cell(p[1]);
    marks[key & 0xffff] = first + pass;
    const found = grid.get(key);
    if (found) {
      found.xy.push(p[0], p[1]);
      found.pass = pass;
    } else grid.set(key, { xy: [p[0], p[1]], pass });
  }
  for (const ring of sampled) for (const p of ring) add(p);
  function split(a: number[], b: number[], out: number[][]) {
    const x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2;
    const r2 = (a[0] - x) ** 2 + (a[1] - y) ** 2;
    if (r2 < 0.000025 || r2 > 0.016) return;
    const r = Math.sqrt(r2),
      limit = r2 - 1e-12;
    const left = cell(x - r),
      right = cell(x + r),
      bottom = cell(y - r),
      top = cell(y + r);
    for (let u = left; u <= right; u++)
      for (let v = bottom; v <= top; v++) {
        const key = u * 1024 + v;
        // Most cells have nothing new after the first pass.
        if (pass && marks[key & 0xffff] < first + pass - 1) continue;
        const found = grid.get(key);
        // An edge that reached this pass was already free of older points.
        const fresh = pass === 0 || (found && found.pass >= pass - 1);
        if (
          !fresh ||
          !(
            (found && holds(found.xy, x, y, limit)) ||
            (pass === 0 && holds(interior.get(key), x, y, limit))
          )
        )
          continue;
        const mid = [x, y];
        add(mid);
        split(a, mid, out);
        out.push(mid);
        split(mid, b, out);
        return;
      }
  }
  let current = sampled;
  for (; pass < 4; pass++) {
    let changed = false;
    current = current.map((ring) => {
      const out: number[][] = [];
      for (let i = 0; i < ring.length; i++) {
        if (i) split(ring[i - 1], ring[i], out);
        out.push(ring[i]);
      }
      if (out.length !== ring.length) changed = true;
      return out;
    });
    if (!changed) break;
  }
  return current;
}
const cell = (x: number) => Math.floor(x * 4);
// The last pass that added a point to a cell, or to another with the same mark.
const marks = new Float64Array(0x10000);
let marked = 0;
function holds(xy: number[] | undefined, x: number, y: number, limit: number) {
  if (xy)
    for (let i = 0; i < xy.length; i += 2) {
      const dx = xy[i] - x,
        dy = xy[i + 1] - y;
      if (dx * dx + dy * dy < limit) return true;
    }
  return false;
}

// Match the renderer's one-degree Fibonacci sampling grid. A sample near
// a border can steal a triangle even if all contour points are outside.
const interior = new Map<number, number[]>();
const samples = Math.round(360 ** 2 / Math.PI);
for (let i = 0; i < samples; i++) {
  const x = (((i * 360) / ((1 + Math.sqrt(5)) / 2)) % 360) - 180;
  const y = (Math.acos((2 * i) / samples - 1) * 180) / Math.PI - 90;
  const key = Math.floor(x * 4) * 1024 + Math.floor(y * 4);
  const list = interior.get(key) ?? [];
  list.push(x, y);
  interior.set(key, list);
}

type Shape = Polygon | MultiPolygon;
// Most islands stay the same when a country changes. Hand out the same rings
// for the same outline, so that its mesh can stay as well. Keep two batches
// and drop the older one when the newer is full.
type Known = { source: number[][][]; result: number[][][] };
const batch = 200_000;
let recent = new Map<string, Known[]>(),
  older = recent,
  size = 0;
function protectPart(source: number[][][]) {
  const [ring] = source,
    middle = ring[ring.length >> 1];
  const key = [source.length, ring.length, ring[0], middle].join();
  const match = (list?: Known[]) =>
    list?.find((k) => sameCoordinates(k.source, source));
  let known = match(recent.get(key));
  if (known) return known.result;
  known = match(older.get(key)) ?? { source, result: protectPolygon(source) };
  size += known.result.reduce((sum, r) => sum + r.length, 0);
  if (size > batch) {
    older = recent;
    recent = new Map();
    size = 0;
  }
  recent.set(key, [...(recent.get(key) ?? []), known]);
  return known.result;
}
const caps = new WeakMap<Shape, Shape>();
export function capGeometry(g: Shape): Shape {
  const previous = caps.get(g);
  if (previous) return previous;
  const result: Shape =
    g.type === "Polygon"
      ? { type: g.type, coordinates: protectPart(g.coordinates) }
      : {
          type: g.type,
          coordinates: g.coordinates.map(protectPart),
        };
  caps.set(g, result);
  return result;
}
