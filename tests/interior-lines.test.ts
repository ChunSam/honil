import { expect, it } from "vitest";
import type { PolityFeature } from "../src/data/loader";
import { exteriorBorders } from "../src/globe/borders";

const feature = (properties: object, ring: number[][]) =>
  ({
    type: "Feature",
    properties: { wikidata: "Q1", ...properties },
    geometry: { type: "Polygon", coordinates: [ring] },
  }) as unknown as PolityFeature;

it("draws no line with the same country on both sides", () => {
  // The two copies share one edge. Along the other they overlap slightly.
  const base = feature({ source: "cliopatria" }, [
    [0, 0],
    [0, 2],
    [1, 2],
    [1, 1],
    [1.05, 0.5],
    [1, 0],
    [0, 0],
  ]);
  const relabel = feature({ source: "overlay", relabel: true }, [
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 2],
    [2, 0],
    [1, 0],
  ]);
  const lines = [...exteriorBorders([base, relabel]).values()].flat();
  const inner = lines.flatMap(({ points }) =>
    points.slice(1).filter((p, i) => {
      const x = (p[0] + points[i][0]) / 2,
        y = (p[1] + points[i][1]) / 2;
      return x > 0.9 && x < 1.1 && y > 0.1 && y < 1.9;
    }),
  );
  expect(inner).toEqual([]);
  // The outer sides stay.
  const xs = lines.flatMap(({ points }) => points.map((p) => p[0]));
  expect(Math.min(...xs)).toBe(0);
  expect(Math.max(...xs)).toBe(2);
});
