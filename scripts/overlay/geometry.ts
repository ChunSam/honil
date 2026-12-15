import clipping from "polygon-clipping";
import { orient2d } from "robust-predicates";
import type { Point } from "./assemble.ts";

function straddles(a: Point, b: Point, c: Point, d: Point) {
  return (
    Math.sign(orient2d(...a, ...b, ...c)) *
      Math.sign(orient2d(...a, ...b, ...d)) <=
    0
  );
}

export function ringError(ring: Point[]) {
  if (ring.length < 4) return "Ring needs at least four positions";
  const n = ring.length - 1;
  if (ring[0][0] !== ring[n][0] || ring[0][1] !== ring[n][1])
    return "Ring must be closed";
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[i + 1],
      next = ring[(i + 2) % n];
    if (
      !a.every(Number.isFinite) ||
      Math.abs(a[0]) > 180 ||
      Math.abs(a[1]) > 90
    )
      return "Invalid longitude or latitude";
    if (a[0] === b[0] && a[1] === b[1]) return "Zero-length edge";
    // Adjacent edges may share their endpoint, but cannot double back.
    if (
      orient2d(...a, ...b, ...next) === 0 &&
      (a[0] - b[0]) * (next[0] - b[0]) + (a[1] - b[1]) * (next[1] - b[1]) > 0
    )
      return "Ring self-intersection at vertex " + (i + 1);
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const c = ring[j],
        d = ring[j + 1];
      if (
        Math.max(a[0], b[0]) < Math.min(c[0], d[0]) ||
        Math.max(c[0], d[0]) < Math.min(a[0], b[0]) ||
        Math.max(a[1], b[1]) < Math.min(c[1], d[1]) ||
        Math.max(c[1], d[1]) < Math.min(a[1], b[1])
      )
        continue;
      if (straddles(a, b, c, d) && straddles(c, d, a, b))
        return `Ring self-intersection at edges ${i} and ${j}`;
    }
  }
}

// Local origin avoids cancellation for tiny slivers. Clipping returns
// counterclockwise exteriors and clockwise holes, so holes subtract.
function signedArea(ring: Point[]) {
  const [x, y] = ring[0];
  let twice = 0;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [c, d] = ring[i];
    twice += (a - x) * (d - y) - (b - y) * (c - x);
  }
  return twice / 2;
}
export function overlaps(a: Point[], b: Point[]) {
  return areasOverlap([a], [b]);
}
export function areasOverlap(a: clipping.Polygon, b: clipping.Polygon) {
  const intersection = clipping.intersection(a, b);
  // East Asia lon/lat plane: 1e-10 square degrees is at most ~1.24 m².
  // Ignore shared edges and numerical slivers introduced by projection.
  return intersection.flat().reduce((sum, r) => sum + signedArea(r), 0) > 1e-10;
}
