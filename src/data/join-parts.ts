import type { Position } from "geojson";
import { crossing } from "../globe/ring-check.ts";
import { ringBox } from "./ring-box.ts";

type Rings = Position[][];
// Coordinates are rounded to about this many degrees when they are built.
const NEAR = 2e-6;

// Twice the signed area. Heights count from the first point, so that small
// rings far from the equator stay exact.
export function twice(ring: Position[]) {
  const y0 = ring[0][1];
  let sum = 0;
  for (let i = 1; i < ring.length; i++)
    sum +=
      (ring[i][0] - ring[i - 1][0]) * (ring[i - 1][1] + ring[i][1] - 2 * y0);
  return sum;
}

type Edge = { ring: number; at: number; a: Position; b: Position };
function edgesIn(rings: Rings, [w, s, e, n]: number[]) {
  const found: Edge[] = [];
  rings.forEach((r, ring) => {
    for (let at = 1; at < r.length; at++) {
      const a = r[at - 1],
        b = r[at];
      if (
        (a[0] < w && b[0] < w) ||
        (a[0] > e && b[0] > e) ||
        (a[1] < s && b[1] < s) ||
        (a[1] > n && b[1] > n)
      )
        continue;
      found.push({ ring, at, a, b });
    }
  });
  return found;
}
// Add the points that lie on an edge, so that shared stretches have equal
// edges. A point beside a vertex becomes that vertex.
function insert(
  rings: Rings,
  edges: Edge[],
  points: Iterable<Position>,
  near: number,
) {
  const same = (a: Position, b: Position) =>
    Math.abs(a[0] - b[0]) < near && Math.abs(a[1] - b[1]) < near;
  const extra = new Map<string, { t: number; p: Position }[]>();
  const moved = new Map<Position, Position>();
  for (const p of points)
    for (const { ring, at, a, b } of edges) {
      if (
        (p[0] < a[0] - near && p[0] < b[0] - near) ||
        (p[0] > a[0] + near && p[0] > b[0] + near) ||
        (p[1] < a[1] - near && p[1] < b[1] - near) ||
        (p[1] > a[1] + near && p[1] > b[1] + near)
      )
        continue;
      const vertex = same(p, a) ? a : same(p, b) ? b : undefined;
      if (vertex) {
        moved.set(p, vertex);
        continue;
      }
      const u = b[0] - a[0],
        v = b[1] - a[1],
        length2 = u * u + v * v;
      const t = ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / length2;
      if (!(t > 0 && t < 1)) continue;
      if (Math.hypot(a[0] + t * u - p[0], a[1] + t * v - p[1]) >= near)
        continue;
      const key = ring + "," + at,
        list = extra.get(key) ?? [];
      list.push({ t, p });
      extra.set(key, list);
    }
  const result = rings.slice();
  let touching = moved.size;
  // Copy long outlines in stretches: most of them stay the same.
  for (const [key, list] of [...extra].sort(
    ([a], [b]) => +b.split(",")[1] - +a.split(",")[1],
  )) {
    const [ring, at] = key.split(",").map(Number);
    if (result[ring] === rings[ring]) result[ring] = rings[ring].slice();
    result[ring].splice(
      at,
      0,
      ...list.sort((a, b) => a.t - b.t).map((e) => e.p),
    );
    touching += list.length;
  }
  return { rings: result, moved, touching };
}

// Pieces that already overlapped leave a knot at the end of the shared
// stretch. A knot that winds like the ring is ground covered twice, so cut it
// off. One that winds the other way is a gap outside both: only a tiny one
// may go, or the pieces stay apart. A knot in a hole is a hole of its own.
const knot = 4e-4;
function untie(
  ring: Position[],
  box: number[],
  knots?: Position[][],
): Position[] | undefined {
  for (let tries = 0; tries < 20; tries++) {
    const found = crossing(edgesIn([ring], box));
    if (!found) return ring;
    const [first, last] = [...found].sort((p, q) => p.at - q.at);
    const { a, b } = first,
      { a: c, b: d } = last;
    const [ux, uy, vx, vy] = [
      b[0] - a[0],
      b[1] - a[1],
      d[0] - c[0],
      d[1] - c[1],
    ];
    const t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / (ux * vy - uy * vx);
    const x: Position = [a[0] + t * ux, a[1] + t * uy];
    const inner = [x, ...ring.slice(first.at, last.at), x],
      outer = [...ring.slice(0, first.at), x, ...ring.slice(last.at)];
    const [small, large] =
      Math.abs(twice(inner)) < Math.abs(twice(outer))
        ? [inner, outer]
        : [outer, inner];
    const extra = twice(small);
    if (extra * twice(large) < 0) {
      if (Math.abs(extra) > knot) return;
    } else knots?.push(small);
    ring = large;
  }
}

// One outline for two pieces of a country that lie side by side. Both wind
// the same way, so they pass a shared edge in opposite directions: drop those
// edges and connect the rest. Gives nothing when they share no edge.
// Outlines rounded more roughly need a larger distance.
export function joinParts(a: Rings, b: Rings, near = NEAR): Rings | undefined {
  const [w, s, e, n] = ringBox(b[0]),
    [w2, s2, e2, n2] = ringBox(a[0]);
  if (w > e2 + near || e < w2 - near || s > n2 + near || n < s2 - near) return;
  const around = [w - near, s - near, e + near, n + near];
  const edges = edgesIn(a, around);
  if (!edges.length || edges.length * b.flat().length > 2e7) return;
  const first = insert(a, edges, new Set(b.flat()), near);
  const snapped = b.map((r) => r.map((p) => first.moved.get(p) ?? p));
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { a: p, b: q } of edges)
    for (const [x, y] of [p, q]) {
      box[0] = Math.min(box[0], x - near);
      box[1] = Math.min(box[1], y - near);
      box[2] = Math.max(box[2], x + near);
      box[3] = Math.max(box[3], y + near);
    }
  const corners = new Set(edges.flatMap((e) => [e.a, e.b]));
  const second = insert(snapped, edgesIn(snapped, box), corners, near);
  if (first.touching + second.touching < 2) return;

  const name = (p: Position) => p[0] + "," + p[1];
  const sides = [
    first.rings,
    second.rings.map((r) =>
      r.filter((p, i) => !i || name(p) !== name(r[i - 1])),
    ),
  ];
  // Only edges beside the other piece can be shared.
  const beside = sides.map((rings) => edgesIn(rings, around));
  const directed = beside.map(
    (edges) => new Set(edges.map(({ a, b }) => name(a) + ">" + name(b))),
  );
  const whole: Rings = [];
  const chains: { side: number; points: Position[] }[] = [];
  let shared = false;
  sides.forEach((rings, side) => {
    const gone = rings.map((): number[] => []);
    for (const { ring, at, a, b } of beside[side])
      if (directed[1 - side].has(name(b) + ">" + name(a))) gone[ring].push(at);
    rings.forEach((r, ring) => {
      const cuts = gone[ring];
      if (!cuts.length) {
        whole.push(r);
        return;
      }
      shared = true;
      // An edge ends at its index. Keep what lies between two dropped edges.
      cuts.forEach((from, k) => {
        const to = cuts[k + 1];
        const points =
          to === undefined
            ? [...r.slice(from), ...r.slice(1, cuts[0])]
            : r.slice(from, to);
        if (points.length > 1) chains.push({ side, points });
      });
    });
  });
  if (!shared) return;
  const starts = new Map<string, typeof chains>();
  for (const c of chains) {
    const key = name(c.points[0]);
    starts.set(key, [...(starts.get(key) ?? []), c]);
  }
  const used = new Set<(typeof chains)[number]>();
  for (const c of chains) {
    if (used.has(c)) continue;
    const ring: Position[] = [c.points[0]];
    let at = c;
    for (;;) {
      used.add(at);
      for (let i = 1; i < at.points.length; i++) ring.push(at.points[i]);
      const end = name(ring[ring.length - 1]);
      if (end === name(ring[0])) break;
      const open = (starts.get(end) ?? []).filter((x) => !used.has(x));
      const next = open.find((x) => x.side !== at.side) ?? open[0];
      if (!next) return;
      at = next;
    }
    whole.push(ring);
  }
  const sign = Math.sign(twice(a[0]));
  const outer = whole.filter((r) => twice(r) * sign > 0);
  // A sliver between two roundings is not a hole.
  const open = whole.filter((r) => twice(r) * sign < -1e-9);
  const holes: Rings = [];
  for (let r = open.pop(); r; r = open.pop()) {
    const hole = untie(r, around, open);
    if (!hole) return;
    holes.push(hole);
  }
  const edge = outer.length === 1 && untie(outer[0], around);
  return edge ? [edge, ...holes] : undefined;
}
