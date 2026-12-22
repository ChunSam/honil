import { afterEach, expect, it } from "vitest";
import type { PolityFeature } from "../src/data/loader";
import recipes from "../data-src/source-fragments.json";
import built from "../src/data/source-fragments.json";
import {
  applyFragments,
  fragmentKey,
  setFragments,
  type FragmentRule,
} from "../src/data/source-fragments";

const box = (w: number, s: number, e: number, n: number) => [
  [w, s],
  [w, n],
  [e, n],
  [e, s],
  [w, s],
];
const row = (id: string, n: number, coordinates: number[][][][]) =>
  ({
    type: "Feature",
    properties: { id, row: n, source: "cliopatria" },
    geometry: { type: "MultiPolygon", coordinates },
  }) as unknown as PolityFeature;
const base = () => [
  row("A", 1, [[box(0, 0, 9, 9)], [box(21, 0, 22, 1)], [box(30, 0, 31, 1)]]),
  row("B", 2, [[box(20, 0, 21, 5)]]),
];
const rule = (reviewed: boolean): FragmentRule => ({
  id: "test",
  owner: "A",
  reviewed,
  rows: {
    1: [
      [1, fragmentKey(box(21, 0, 22, 1)), "B"],
      [2, fragmentKey(box(30, 0, 31, 1)), null],
    ],
  },
});
afterEach(() => setFragments());

it("joins a fragment to its neighbour and drops one without", () => {
  setFragments([rule(true)]);
  const rows = base();
  const [a, b] = applyFragments(rows);
  expect(a.geometry.coordinates).toEqual([box(0, 0, 9, 9)]);
  // One joined outline, so no border is drawn along the old seam.
  expect(b.geometry.type).toBe("Polygon");
  const ring = b.geometry.coordinates[0] as number[][];
  expect(Math.max(...ring.map((p) => p[0]))).toBe(22);
  let turn = 0;
  for (let i = 1; i < ring.length; i++)
    turn += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1];
  // Same winding as the source, or the cap would fill the globe.
  expect(turn).toBeLessThan(0);
  expect(rows).toEqual(base());
});

it("hides drafts unless they are previewed", () => {
  setFragments([rule(false)]);
  const rows = base();
  expect(applyFragments(rows)).toBe(rows);
  setFragments([rule(false)], true);
  expect(applyFragments(rows)[0].geometry.coordinates).toHaveLength(1);
});

it("leaves a row alone when a piece is not the pinned one", () => {
  const r = rule(true);
  r.rows[1][0][1] = "1,2,3,4";
  setFragments([r]);
  const rows = base();
  expect(applyFragments(rows)).toBe(rows);
});

it("keeps Sylt with Germany", () => {
  const [w, s, e, n] = recipes[0].keep[0].box;
  for (const list of Object.values(built[0].rows))
    for (const [, key] of list as unknown as [number, string][]) {
      const [a, b, c, d] = key.split(",").map((v) => Number(v) / 1e3);
      expect(a < e && c > w && b < n && d > s, key).toBe(false);
    }
});

it("keeps Naxos German in 1944 only", () => {
  const { box: b, start, end } = recipes[0].keep[1];
  expect([start, end]).toEqual([1944, 1944]);
  const hits = Object.values(built[0].rows).map(
    (list) =>
      (list as unknown as [number, string][]).filter(([, key]) => {
        const [w, s, e, n] = key.split(",").map((v) => Number(v) / 1e3);
        return w < b[2] && e > b[0] && s < b[3] && n > b[1];
      }).length,
  );
  // Stray before the war, German-held in the last row.
  expect(hits.at(0)).toBeGreaterThan(0);
  expect(hits.at(-1)).toBe(0);
});

it("gives every recipe sources, a note and capped confidence", () => {
  expect(built.map((r) => [r.id, r.reviewed])).toEqual(
    recipes.map((r) => [r.id, r.reviewed]),
  );
  for (const r of recipes) {
    expect(r.sources.every((s) => s.startsWith("https://"))).toBe(true);
    expect(r.note_ko).toBeTruthy();
    if (!r.reviewed) expect(r.confidence).toBeLessThanOrEqual(2);
  }
});
