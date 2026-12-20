import { describe, expect, it } from "vitest";
import capEars from "../src/globe/cap-ears.ts";
import Triangulation from "../src/globe/cap-triangles.ts";

const rad = Math.PI / 180;
function arc(a: number[], b: number[]) {
  const [x, y, u, v] = [...a, ...b].map((d) => d * rad);
  const h =
    Math.sin((v - y) / 2) ** 2 +
    Math.cos(y) * Math.cos(v) * Math.sin((u - x) / 2) ** 2;
  return (2 * Math.asin(Math.sqrt(h))) / rad;
}
// Points one degree apart on the sphere, as the cap sampler places them.
function grid(south: number) {
  const points: number[][] = [];
  for (let y = 0; y <= 8; y++) {
    const step = 1 / Math.cos((south + y) * rad);
    const n = Math.round(40 / step);
    for (let i = 0; i <= n; i++)
      points.push([
        80 + (40 * i) / n,
        south + y + (y % 8 && i && i < n ? 0.2 * Math.sin(i * 7 + y) : 0),
      ]);
  }
  return points;
}
const edges = (t: ArrayLike<number>) =>
  Array.from({ length: t.length }, (_, i) => [
    t[i],
    t[i % 3 === 2 ? i - 2 : i + 1],
  ]);
const cross = (p: number[][], a: number, b: number, c: number) =>
  (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) -
  (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);

describe("cap triangles", () => {
  it("keeps northern triangles short enough to clear the land", () => {
    const points = grid(70);
    const { triangles } = Triangulation.from(points);
    // Facets longer than about 2.3 degrees sink below the land surface.
    const longest = Math.max(
      ...edges(triangles).map(([a, b]) => arc(points[a], points[b])),
    );
    expect(longest).toBeLessThan(2.2);
  });
  it("covers the same area without folding", () => {
    const points = grid(70);
    const { triangles } = Triangulation.from(points);
    let sum = 0;
    for (let i = 0; i < triangles.length; i += 3) {
      const size = cross(
        points,
        triangles[i],
        triangles[i + 1],
        triangles[i + 2],
      );
      expect(size).toBeLessThanOrEqual(0);
      sum -= size / 2;
    }
    expect(sum).toBeCloseTo(320, 6);
  });
  it("leaves short edges alone", () => {
    const points = grid(0).map(([x, y]) => [x / 10, y / 10]);
    const flat = new Float64Array(points.flat());
    expect(Triangulation.from(points).triangles).toEqual(
      new Triangulation(flat).triangles,
    );
  });
  it("shortens diagonals in a narrow island", () => {
    // A bent strip five degrees long and at most half a degree wide.
    const x = Array.from({ length: 26 }, (_, i) => i / 5);
    const south = x.map((v) => [v, -8 - 0.1 * Math.sin(v)]);
    const north = x.map((v) => [v, -7.6 + 0.1 * Math.sin(v * 2)]).reverse();
    const ring = [...south, ...north];
    const triangles = capEars(ring.flat());
    expect(triangles).toHaveLength((ring.length - 2) * 3);
    const area = ring.reduce((sum, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return sum + (p[0] * q[1] - q[0] * p[1]) / 2;
    }, 0);
    let total = 0;
    for (let i = 0; i < triangles.length; i += 3)
      total += Math.abs(
        cross(ring, triangles[i], triangles[i + 1], triangles[i + 2]) / 2,
      );
    expect(total).toBeCloseTo(Math.abs(area), 9);
    expect(
      Math.max(...edges(triangles).map(([a, b]) => arc(ring[a], ring[b]))),
    ).toBeLessThan(2.2);
  });
});
