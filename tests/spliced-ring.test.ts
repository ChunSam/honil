import { describe, expect, it } from "vitest";
import type { Position } from "geojson";
import { detour, type Detour } from "../src/data/coast-detours.ts";
import { SplicedRing } from "../src/data/spliced-ring.ts";

// Reproducible pseudo-random numbers.
function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function circle(n: number, next: () => number): Position[] {
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI,
      r = 10 + next();
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  // Some sources repeat a vertex.
  if (n > 9) ring.splice(5, 0, [...ring[5]]);
  return [...ring, ring[0]];
}
const between = (a: Position, b: Position, t: number) => [
  a[0] + t * (b[0] - a[0]),
  a[1] + t * (b[1] - a[1]),
];

describe("SplicedRing", () => {
  it("equals one detour after another on the whole ring", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const next = random(seed * 7919);
      let ring = circle([3, 4, 12, 63, 64, 65, 400][seed % 7], next);
      const spliced = new SplicedRing(ring);
      let done = 0;
      for (let k = 0; k < 40; k++) {
        const pick = () => {
          const i = Math.floor(next() * (ring.length - 1));
          // Vertices, edge points and points off the ring.
          const t = [0, 1, next(), next()][Math.floor(next() * 4)];
          const p = between(ring[i], ring[i + 1], t);
          return next() < 0.05 ? [p[0] + 1, p[1]] : p;
        };
        const from = pick(),
          to = next() < 0.05 ? from : pick();
        const middle = between(from, to, next());
        const path = [[], [middle], [from, middle, middle, to]][
          Math.floor(next() * 3)
        ];
        const step: Detour = { from, to, path };
        const expected = detour(ring, step);
        expect(spliced.replace(step)).toBe(expected !== undefined);
        if (expected) {
          ring = expected;
          done++;
        }
        expect(spliced.points()).toEqual(ring);
      }
      expect(done).toBeGreaterThan(5);
    }
  });
});
