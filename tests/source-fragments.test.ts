import { afterEach, expect, it } from "vitest";
import type { Ring } from "polygon-clipping";
import type { PolityFeature } from "../src/data/loader";
import recipes from "../data-src/source-fragments.json";
import built from "../src/data/source-fragments.json";
import { freeYears } from "../scripts/free-years";
import {
  applyFragments,
  fragmentKey,
  fragmentNotes,
  fragmentVersions,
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
  owners: ["A"],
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
  const [a, b] = applyFragments(rows, 1);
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
  expect(applyFragments(rows, 1)).toBe(rows);
  setFragments([rule(false)], true);
  expect(applyFragments(rows, 1)[0].geometry.coordinates).toHaveLength(1);
});

it("leaves a row alone when a piece is not the pinned one", () => {
  const r = rule(true);
  r.rows[1][0][1] = "1,2,3,4";
  setFragments([r]);
  const rows = base();
  expect(applyFragments(rows, 1)).toBe(rows);
});

it("keeps Sylt with Germany", () => {
  const [w, s, e, n] = recipes[0].keep![0].box;
  for (const list of Object.values(built[0].rows))
    for (const [, key] of list as unknown as [number, string][]) {
      const [a, b, c, d] = key.split(",").map((v) => Number(v) / 1e3);
      expect(a < e && c > w && b < n && d > s, key).toBe(false);
    }
});

it("keeps Naxos German in 1944 only", () => {
  const { box: b, start, end } = recipes[0].keep![1];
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
  // Towns have their own recipes, see small-zones.test.ts.
  expect(built.filter((r) => !r.zone).map((r) => [r.id, r.reviewed])).toEqual(
    recipes.map((r) => [r.id, r.reviewed]),
  );
  for (const r of recipes) {
    expect(r.sources.length).toBeGreaterThan(0);
    for (const s of r.sources) {
      expect(s.url).toMatch(/^https:/);
      expect(s.title).toBeTruthy();
    }
    expect(r.note_ko).toBeTruthy();
    if (!r.reviewed) expect(r.confidence).toBeLessThanOrEqual(2);
  }
});

it("moves a piece only in the years given, and splits the display there", () => {
  const r = rule(true);
  r.rows = { 1: [[1, fragmentKey(box(21, 0, 22, 1)), "B", 5, 8]] };
  setFragments([r]);
  const rows = base();
  const size = (year: number) =>
    applyFragments(rows, year)[0].geometry.coordinates.length;
  expect([4, 5, 8, 9].map(size)).toEqual([3, 2, 2, 3]);
  const [a, b, c, d] = [4, 5, 8, 9].map((y) => fragmentVersions(y).join());
  expect(a).not.toBe(b);
  expect(b).toBe(c);
  expect(c).not.toBe(d);
  const notes = (year: number) =>
    applyFragments(rows, year).map((f) => fragmentNotes(f.properties).length);
  expect(notes(4)).toEqual([0, 0]);
  expect(notes(5)).toEqual([1, 1]);
});

it("applies several rules to one row", () => {
  const one = rule(true),
    two = rule(true);
  one.rows = { 1: [[1, fragmentKey(box(21, 0, 22, 1)), "B"]] };
  two.id = "other";
  two.rows = { 1: [[2, fragmentKey(box(30, 0, 31, 1)), null]] };
  setFragments([one, two]);
  expect(applyFragments(base(), 1)[0].geometry.coordinates).toHaveLength(1);
});

it("hands pieces to a country that the source leaves out, from both outlines", () => {
  const polity = { ...row("C", 7, []).properties, polityFrom: 0, polityTo: 9 };
  const r = rule(true);
  const piece = [1, fragmentKey(box(21, 0, 22, 1)), "C"] as [
    number,
    string,
    string,
  ];
  r.rows = { 1: [piece], 3: [piece] };
  r.polity = polity;
  setFragments([r]);
  // Row 3 stands for the group that holds the same land once more.
  const rows = [
    ...base(),
    { ...row("A", 3, []), geometry: base()[0].geometry },
  ];
  const out = applyFragments(rows, 1);
  const added = out.filter((f) => f.properties.id === "C");
  expect(added).toHaveLength(1);
  expect(added[0].geometry.coordinates.flat(9)).toHaveLength(10);
  expect(out[0].geometry.coordinates).toHaveLength(2);
  expect(out[2].geometry.coordinates).toHaveLength(2);
  expect(fragmentNotes(added[0].properties)).toHaveLength(1);
});

it("continues a country in the years the source leaves blank", () => {
  const r = rule(true);
  r.rows = {};
  r.polity = { ...row("C", 7, []).properties, polityFrom: 0, polityTo: 9 };
  r.land = { start: 3, end: 9, geometry: [[box(40, 0, 41, 1) as Ring]] };
  setFragments([r]);
  const rows = [...base(), row("D", 4, [[box(41, 0, 45, 5)]])];
  // Nothing is added to a partial map without the neighbours.
  expect(applyFragments(base(), 3)).toHaveLength(2);
  expect(applyFragments(rows, 2)).toHaveLength(3);
  expect(applyFragments(rows, 3).at(-1)!.properties.id).toBe("C");
  // An earlier outline of the same country shows its whole span.
  const own = applyFragments([row("C", 5, [[box(40, 0, 41, 1)]])], 2);
  expect(own[0].properties.polityTo).toBe(9);
});

it("keeps an island with the owner of the piece around it", () => {
  const r = rule(true);
  r.rows = { 1: [[1, fragmentKey(box(21, 0, 22, 1)), "B"]] };
  r.island = box(21.4, 0.4, 21.6, 0.6) as Ring;
  setFragments([r]);
  const [a, b] = applyFragments(base(), 1);
  expect(a.geometry.coordinates).toHaveLength(3);
  expect(a.geometry.coordinates).toContainEqual([r.island]);
  const [polygon] = [b.geometry.coordinates] as number[][][][];
  expect(polygon).toHaveLength(2);
});

it("leaves out a country drawn only in the wrong place", () => {
  const r = rule(true);
  r.owners = ["B"];
  r.rows = { 2: [[0, fragmentKey(box(20, 0, 21, 5)), "A"]] };
  setFragments([r]);
  const out = applyFragments(base(), 1);
  expect(out.map((f) => f.properties.id)).toEqual(["A"]);
});

it("fills a blank cell for a neighbour, in the years given only", () => {
  const r = rule(true);
  r.rows = {};
  r.fills = [{ to: "B", start: 3, end: 5, ring: box(21, 0, 22, 5) as Ring }];
  setFragments([r]);
  const rows = base();
  const width = (year: number) => {
    const b = applyFragments(rows, year)[1];
    return Math.max(...(b.geometry.coordinates.flat(3) as number[]));
  };
  expect([2, 3, 5, 6].map(width)).toEqual([21, 22, 22, 21]);
  // One outline without a seam, and the panel can name the rule.
  const [, b] = applyFragments(rows, 3);
  expect(b.geometry.type).toBe("Polygon");
  expect(fragmentNotes(b.properties)).toHaveLength(1);
  expect(fragmentVersions(2)).not.toEqual(fragmentVersions(3));
});

it("adds no cell when its new owner is not drawn beside it", () => {
  const r = rule(true);
  r.rows = {};
  r.fills = [
    { to: "B", start: 3, end: 5, ring: box(60, 1, 61, 2) as Ring },
    { to: "Z", start: 3, end: 5, ring: box(21, 0, 22, 5) as Ring },
  ];
  setFragments([r]);
  const rows = base();
  expect(applyFragments(rows, 3)).toEqual(rows);
});

it("adds land set apart from its owner only when the rule says so", () => {
  const r = rule(true);
  r.rows = {};
  r.fills = [
    {
      to: "B",
      start: 3,
      end: 5,
      ring: box(60, 1, 61, 2) as Ring,
      apart: true,
    },
  ];
  setFragments([r]);
  expect(applyFragments(base(), 3)[1].geometry.coordinates).toHaveLength(2);
});

// The island rules find their piece by its place in the source outline.
it("keeps the order of the pieces when it fills a cell beside one", () => {
  const r = rule(true);
  r.rows = {};
  r.fills = [{ to: "B", start: 3, end: 5, ring: box(21, 0, 22, 5) as Ring }];
  setFragments([r]);
  const rows = base();
  const [, b] = rows;
  const first = (
    b.geometry.type === "Polygon"
      ? b.geometry.coordinates
      : b.geometry.coordinates[0]
  ) as Ring[];
  const far = [
    [box(40, 0, 41, 1) as Ring],
    [box(50, 0, 51, 1) as Ring],
  ] as Ring[][];
  rows[1] = {
    ...b,
    geometry: { type: "MultiPolygon", coordinates: [far[0], first, far[1]] },
  };
  const out = applyFragments(rows, 3)[1].geometry.coordinates as Ring[][];
  expect(out).toHaveLength(3);
  expect(out[0]).toEqual(far[0]);
  expect(Math.max(...out[1][0].map(([x]) => x))).toBe(22);
  expect(out[2]).toEqual(far[1]);
});

it("draws one country again where the source left parts of it out", () => {
  const r = rule(true);
  r.rows = {};
  const polity = { ...row("C", 7, []).properties, from: 1, to: 2 };
  const geometry = [[box(0, 0, 20, 9) as Ring]];
  r.whole = [{ ids: ["A"], start: 3, end: 5, polity, geometry }];
  // Later rules see the restored country, not the row that it replaces.
  const next = rule(true);
  next.id = "next";
  next.owners = ["B"];
  next.rows = { 2: [[0, fragmentKey(box(20, 0, 21, 5)), "C"]] };
  setFragments([r, next]);
  const rows = base();
  const ids = (y: number) =>
    applyFragments(rows, y).map((f) => f.properties.id);
  expect(ids(2)).toEqual(["A"]);
  expect(ids(3)).toEqual(["C"]);
  expect(ids(6)).toEqual(["A"]);
  const [c] = applyFragments(rows, 3);
  expect([c.properties.from, c.properties.to]).toEqual([3, 5]);
  expect(fragmentNotes(c.properties).map((n) => n.id)).toEqual([
    "test",
    "next",
  ]);
  expect(c.geometry.type).toBe("Polygon");
  // A partial map without the replaced country stays as it is.
  const other = [row("D", 4, [[box(41, 0, 45, 5)]])];
  expect(applyFragments(other, 3)).toBe(other);
  setFragments([{ ...r, reviewed: false }]);
  expect(applyFragments(rows, 3)).toBe(rows);
});

it("leaves no hole at Tianjin in the restored China", () => {
  // The Austrian, Russian and German pieces, which the source drops in turn.
  const points = [
    [117.4, 39.58],
    [117.55, 39.35],
    [117.35, 38.95],
    [117.35, 39.85],
  ];
  const inside = (ring: number[][], [x, y]: number[]) =>
    ring.slice(1).reduce((odd, [c, d], i) => {
      const [a, b] = ring[i];
      return b > y !== d > y && x < a + ((y - b) / (d - b)) * (c - a)
        ? !odd
        : odd;
    }, false);
  const rule = (built as unknown as FragmentRule[]).find(
    (r) => r.id === "republican-china-1917",
  )!;
  for (const { start, geometry } of rule.whole!)
    for (const p of points)
      expect(
        geometry.some(
          ([outer, ...holes]) =>
            inside(outer, p) && !holes.some((h) => inside(h, p)),
        ),
        `${start} ${p}`,
      ).toBe(true);
});

it("leaves the years that another rule has filled", () => {
  expect(freeYears(1, 9, [])).toEqual([[1, 9]]);
  expect(freeYears(1, 9, [[4, 6]])).toEqual([
    [1, 3],
    [7, 9],
  ]);
  expect(
    freeYears(1, 9, [
      [-3, 2],
      [9, 12],
    ]),
  ).toEqual([[3, 8]]);
  expect(freeYears(1, 9, [[1, 9]])).toEqual([]);
  expect(freeYears(1, 9, [[20, 30]])).toEqual([[1, 9]]);
});

it("gives each cell with a known border to one country a year", () => {
  const find = (id: string) =>
    (built as unknown as FragmentRule[]).find((r) => r.id === id)!.fills!;
  const known = find("blank-cells-known-borders"),
    rest = find("blank-cells");
  for (const [i, f] of known.entries())
    for (const g of [...rest, ...known.slice(i + 1)])
      expect(
        String(f.ring) !== String(g.ring) || f.end < g.start || g.end < f.start,
        `${f.to} ${f.start} and ${g.to} ${g.start}`,
      ).toBe(true);
  // The middle of the cell, a year, and the country that the treaty names.
  for (const [x, y, year, to] of [
    [-76.8, 38.25, 1862, "Q30"],
    [-66.61, -9.84, 1903, "Q750"],
    [-66.61, -9.84, 1904, "Q155"],
    [-56.16, -27.39, 1877, "Q414"],
    [6.66, 52.02, 1764, "Q12548"],
    [6.66, 52.02, 1765, "Q170072"],
    [6.66, 52.02, 1939, "Q55"],
    [14.56, 51.68, 1950, "Q16957"],
    [14.56, 51.68, 2024, "Q183"],
    [21.42, 56.28, 1939, "Q211"],
    [35.56, 33.88, 1272, "Q55502"],
    [40.52, 34.2, 1936, "Q149805"],
    [41.23, 35.03, 1944, "Q8680"],
    [44.79, 42.72, 1992, "Q159"],
  ] as const) {
    const held = [...known, ...rest].filter((f) => {
      const [xs, ys] = [0, 1].map((k) => f.ring.map((p) => p[k]));
      const near = (v: number[], c: number) =>
        Math.abs((Math.min(...v) + Math.max(...v)) / 2 - c) < 0.02;
      return near(xs, x) && near(ys, y) && f.start <= year && f.end >= year;
    });
    expect(
      held.map((f) => f.to),
      `${x},${y} ${year}`,
    ).toEqual([to]);
  }
});
