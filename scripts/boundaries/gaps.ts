import { strict as assert } from "node:assert";
import clip, { type Polygon, type Pair } from "polygon-clipping";
import { area } from "../remaining/measure.ts";
// Local WGS84 tangent-plane distances, used only for small islands.
// Distance to a convex filled polygon is convex, so its maximum over
// a triangulated gap occurs at a vertex. Do not apply to concave bases.
export function convexGaps(base: Polygon, land: Polygon, latitude: number) {
  assert(base.length === 1 && land.length === 1);
  const rad = Math.PI / 180,
    s = Math.sin(latitude * rad),
    e = 0.0066943799901413165,
    k = 1 - e * s * s;
  const dx = (6378.137 * rad * Math.cos(latitude * rad)) / Math.sqrt(k),
    dy = (6378.137 * rad * (1 - e)) / Math.pow(k, 1.5);
  const ring = base[0];
  assert.deepEqual(ring[0], ring.at(-1));
  const edges = ring.slice(1).map(([x, y], i) => {
    const [a, b] = ring[i],
      u = (x - a) * dx,
      v = (y - b) * dy;
    assert(u || v);
    const sides = ring.map(([w, z]) => u * (z - b) * dy - v * (w - a) * dx);
    assert(Math.min(...sides) >= -1e-8 || Math.max(...sides) <= 1e-8);
    return ([w, z]: Pair) => {
      const p = (w - a) * dx,
        q = (z - b) * dy,
        t = Math.max(0, Math.min(1, (p * u + q * v) / (u * u + v * v)));
      return Math.hypot(p - t * u, q - t * v);
    };
  });
  const distance = (p: Pair) => Math.min(...edges.map((f) => f(p)));
  return clip.difference(land, base).map((poly) => {
    assert.equal(poly.length, 1);
    const line = poly[0];
    let coast = 0;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [x, y] = line[i];
      if (distance([(x + a) / 2, (y + b) / 2]) > 1e-8)
        coast += Math.hypot(dx * (x - a), dy * (y - b));
    }
    return {
      area: area([poly]),
      coast,
      maximum: Math.max(...line.map(distance)),
    };
  });
}

// Bound the largest shoreline-to-fill distance, even if the nearest
// segment changes halfway along a coast. Distances to individual straight
// segments are convex. The minimum of their endpoint bounds is an upper
// bound on this subinterval. Refine until within one metre in the local plane.
export function shoreDistance(
  base: Polygon[],
  land: Polygon,
  latitude: number,
  exclude: (a: Pair, b: Pair) => boolean = () => false,
  neighbours: Polygon[] = [],
  onBorder?: (a: Pair, b: Pair, length: number) => void,
  uncovered?: Polygon[],
) {
  assert(base.length);
  const rad = Math.PI / 180,
    s = Math.sin(latitude * rad),
    e = 0.0066943799901413165,
    k = 1 - e * s * s;
  const dx = (6378.137 * rad * Math.cos(latitude * rad)) / Math.sqrt(k),
    dy = (6378.137 * rad * (1 - e)) / Math.pow(k, 1.5);
  const edges = base
    .concat(neighbours)
    .flat()
    .flatMap((r) =>
      r.slice(1).map(([x, y], i) => {
        const [a, b] = r[i],
          u = (x - a) * dx,
          v = (y - b) * dy;
        return ([w, z]: Pair) => {
          const p = (w - a) * dx,
            q = (z - b) * dy,
            t = Math.max(
              0,
              Math.min(1, (p * u + q * v) / (u * u + v * v) || 0),
            );
          return Math.hypot(p - t * u, q - t * v);
        };
      }),
    );
  let maximum = 0,
    coast = 0;
  const distances = (p: Pair) => edges.map((f) => f(p));
  function visit(a: Pair, b: Pair, left: number[], right: number[]) {
    const upper = Math.min(...left.map((d, i) => Math.max(d, right[i])));
    maximum = Math.max(maximum, Math.min(...left), Math.min(...right));
    if (upper <= maximum + 0.001) return;
    const mid: Pair = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      center = distances(mid);
    visit(a, mid, left, center);
    visit(mid, b, center, right);
  }
  for (const poly of uncovered ?? clip.difference(land, ...base))
    for (const line of poly)
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1],
          b = line[i];
        if (exclude(a, b)) continue;
        if (
          Math.min(...distances([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])) <= 1e-8
        ) {
          onBorder?.(a, b, Math.hypot(dx * (b[0] - a[0]), dy * (b[1] - a[1])));
          continue;
        }
        coast += Math.hypot(dx * (b[0] - a[0]), dy * (b[1] - a[1]));
        visit(a, b, distances(a), distances(b));
      }
  return { maximum, coast };
}
