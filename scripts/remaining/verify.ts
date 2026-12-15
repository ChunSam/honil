import { ok, deepStrictEqual } from "node:assert/strict";
import clipping, { type MultiPolygon } from "polygon-clipping";
import { intersect } from "./measure.ts";

// Conservative upper bound in km². Translate before taking cross products
// so nearly coincident edges far from the origin do not cancel.
function bound(parts: MultiPolygon) {
  let sum = 0;
  for (const [ring] of parts) {
    const [[x, y]] = ring;
    let twice = 0;
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = ring[i - 1],
        [c, d] = ring[i];
      twice += (a - x) * (d - y) - (c - x) * (b - y);
    }
    sum += Math.abs(twice) * 6250;
  }
  return sum;
}
export function clear(hit: MultiPolygon, others: MultiPolygon[]) {
  return others.every((p) => bound(intersect(hit, p)) < 1e-6);
}
export function verify(a: MultiPolygon, b: MultiPolygon, c: MultiPolygon) {
  for (const p of [a, b, c])
    deepStrictEqual(boundaries(p), boundaries(clipping.union(p)));
  const error =
    bound(clipping.xor(clipping.union(a, b), clipping.union(c, b))) +
    bound(clipping.intersection(c, b)) +
    bound(clipping.xor(c, clipping.difference(a, b)));
  ok(error < 1e-6, "Coverage error " + error);
  return error;
}

// Reject even redundant edges in cut candidates. A union must preserve
// every boundary edge, ring and component, modulo winding and order.
function boundaries(parts: MultiPolygon) {
  return parts
    .map((poly) =>
      poly
        .map((ring) => {
          ok(ring.length >= 4 && String(ring[0]) === String(ring.at(-1)));
          return ring
            .slice(1)
            .map((p, i) => [String(p), String(ring[i])].sort().join(":"))
            .sort()
            .join(";");
        })
        .sort()
        .join("|"),
    )
    .sort();
}
