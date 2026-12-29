import { afterEach, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import fragments from "../src/data/source-fragments.json";
import islands from "../data-src/island-splits.json";
import type { Ring } from "polygon-clipping";
import type { PolityFeature } from "../src/data/loader";
import {
  applyFragments,
  fragmentKey,
  setFragments,
  type FragmentRule,
} from "../src/data/source-fragments";
import { shifts } from "../src/globe/geography";
import { scatteredNote } from "../src/data/scattered";
import {
  holdersAt,
  setZones,
  zonesAt,
  type SmallZone,
} from "../src/data/small-zones";

afterEach(() => {
  setFragments();
  setZones();
});
const box = (w: number, s: number, e: number, n: number): Ring => [
  [w, s],
  [w, n],
  [e, n],
  [e, s],
  [w, s],
];
const polity = (id: string, ...rings: Ring[]) =>
  ({
    type: "Feature",
    properties: { id, name: id, source: "cliopatria", from: 1, to: 9 },
    geometry: { type: "MultiPolygon", coordinates: rings.map((r) => [r]) },
  }) as unknown as PolityFeature;
const town = box(4, 4, 5, 5),
  home = box(30, 0, 31, 1),
  far = box(32, 0, 33, 1),
  seat = box(4.4, 4.4, 4.5, 4.5);
const hollow = () => {
  const f = polity("Land", box(0, 0, 10, 10));
  (f.geometry.coordinates as Ring[][])[0].push(town.slice().reverse() as Ring);
  return f;
};
const rule = (zone: Partial<FragmentRule["zone"]>, to = "Land" as string) =>
  ({
    id: "z",
    owners: [],
    reviewed: true,
    rows: {},
    zone: {
      pieces: [{ id: "Power", key: fragmentKey(town), to, start: 3, end: 5 }],
      ...zone,
    },
  }) as unknown as FragmentRule;

it("gives a town to the land around, in the years given only", () => {
  setFragments([rule({})]);
  const rows = [hollow(), polity("Power", home, town, far)];
  expect(applyFragments(rows, 2)).toEqual(rows);
  expect(applyFragments(rows, 6)).toEqual(rows);
  const [land, power] = applyFragments(rows, 3);
  expect(land.geometry.coordinates).toHaveLength(1);
  expect(power.geometry.coordinates).toEqual([[home], [far]]);
});

it("keeps a country whose only land is the town", () => {
  setFragments([rule({ seat })]);
  const out = applyFragments([hollow(), polity("Power", town)], 3);
  expect(out.map((f) => f.properties.id)).toEqual(["Land", "Power"]);
  expect(out[1].geometry.coordinates).toEqual([seat]);
  // The land around leaves the speck out.
  expect(out[0].geometry.coordinates).toHaveLength(2);
});

it("leaves a speck in the place of the piece, for the countries named", () => {
  const rows = [hollow(), polity("Power", home, town, far)];
  setFragments([rule({ seat, seats: ["Power"] })]);
  expect(applyFragments(rows, 3)[1].geometry.coordinates).toEqual([
    [home],
    [seat],
    [far],
  ]);
  setFragments([rule({ seat, seats: ["Other"] })]);
  expect(applyFragments(rows.slice(), 3)[1].geometry.coordinates).toHaveLength(
    2,
  );
});

const zone = (reviewed: boolean): SmallZone => ({
  id: "z",
  ko: "곳",
  lat: 1,
  lng: 1,
  wikidata: "Q1",
  reviewed,
  note_ko: "",
  sources: [],
  holders: [
    { id: "A", name: "A", from: 3, to: 5 },
    { id: "B", name: "B", from: 5, to: 6 },
  ],
});
it("marks a town only when someone holds it", () => {
  setZones([zone(true)]);
  expect([2, 3, 6, 7].map((y) => zonesAt(y).length)).toEqual([0, 1, 1, 0]);
  expect(holdersAt(zone(true), 5).map((h) => h.id)).toEqual(["A", "B"]);
  // Markers are kept by identity.
  expect(zonesAt(3)[0]).toBe(zonesAt(4)[0]);
});
it("shows a draft in the preview only", () => {
  setZones([zone(false)]);
  expect(zonesAt(3)).toEqual([]);
  setZones([zone(false)], true);
  expect(zonesAt(3)).toHaveLength(1);
});
it("has a place, a source and the same approval in both files", () => {
  const read = (f: string) => JSON.parse(readFileSync(f, "utf8"));
  const recipes = read("data-src/small-zones.json"),
    built = read("src/data/small-zones.json"),
    rules = read("src/data/source-fragments.json");
  for (const r of recipes) {
    expect(r.wikidata).toMatch(/^Q[1-9]\d*$/);
    expect(r.note_ko).toBeTruthy();
    const z = built.find((b: SmallZone) => b.id === r.id);
    expect([z.reviewed, z.note_ko]).toEqual([r.reviewed, r.note_ko]);
    expect(rules.find((b: FragmentRule) => b.id === r.id).reviewed).toBe(
      r.reviewed,
    );
  }
});

it("says that scattered German lands are drawn roughly, in their years", () => {
  const row = (id: string, from: number, to: number) =>
    ({ id, from, to, source: "cliopatria" }) as PolityFeature["properties"];
  expect(scatteredNote(row("Q12548", 1700, 1701))).toContain("대략적");
  expect(scatteredNote(row("Q12548", 1000, 1050))).toBeUndefined();
  expect(scatteredNote(row("Q27306", 1900, 1910))).toBeUndefined();
});

it("moves a covered label to the side where its town lies", () => {
  const at = (top: number) => ({ left: 0, right: 50, top, bottom: top + 44 });
  const north = [{ box: at(0), lat: 36 }];
  expect(shifts(35, at(20), north)[1]).toBeGreaterThan(0);
  expect(shifts(37, at(20), north)[1]).toBeLessThan(0);
  expect(shifts(35, at(200), north)).toEqual([0]);
});

const splits = (fragments as unknown as FragmentRule[]).filter((r) =>
  r.id.startsWith("split-saint-martin"),
);
it("keeps the approval of each divided island", () => {
  const [{ reviewed }] = islands;
  expect(splits.map((r) => r.reviewed)).toEqual([reviewed, reviewed]);
});
it.each([1700, 1750, 1950, 2020])("Saint Martin in %i", (year) => {
  const square = (id: string, key: string) => {
    const [w, s, e, n] = key.split(",").map((v) => +v / 1000);
    return {
      type: "Feature",
      properties: { id, name: id, from: year, to: year, source: "cliopatria" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [w, s],
            [w, n],
            [e, n],
            [e, s],
            [w, s],
          ],
        ],
      },
    } as unknown as PolityFeature;
  };
  const pieces = splits.flatMap((r) =>
    r.zone!.pieces.filter((p) => p.start <= year && year <= p.end),
  );
  // One country held the whole island in 1700.
  if (year === 1700) return expect(pieces).toEqual([]);
  const rows = pieces.map((p) => square(p.id, p.key));
  const paris = splits
    .flatMap((r) => r.fills ?? [])
    .find((f) => f.start <= year && year <= f.end);
  if (paris) rows.push(square(paris.to, "2000,48000,3000,49000"));
  setFragments(splits, true);
  const after = applyFragments(rows, year);
  setFragments();
  const holders = (x: number, y: number) =>
    new Set(
      after
        .filter((f) =>
          (f.geometry.type === "Polygon"
            ? [f.geometry.coordinates]
            : f.geometry.coordinates
          ).some((p) => inside(p[0], x, y)),
        )
        .map((f) => f.properties.id),
    );
  const north = holders(-63.05, 18.09),
    south = holders(-63.06, 18.035);
  expect(north.size).toBeGreaterThan(0);
  expect(south.size).toBeGreaterThan(0);
  expect([...north].filter((id) => south.has(id))).toEqual([]);
  // Anguilla was in neither half.
  expect(holders(-63.05, 18.22).size).toBe(0);
  expect(after.every((f) => f.properties.fragments?.length)).toBe(true);
});
function inside(r: number[][], x: number, y: number) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = r[i],
      [d, e] = r[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
}
