import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts, displayCutNote } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon } from "polygon-clipping";
import rules from "../data-src/display-cuts.json";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
const base = toPolities(read("451.topojson"));
const atlas = read("coast.json");
const show = (rows: typeof base) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const target = (rows: typeof base, row: number) =>
  rows.find((f) => f.properties.row === row)!;
const shape = (rows: typeof base, row: number) =>
  target(rows, row).geometry.coordinates as MultiPolygon;
it("preserves every existing ring and cuts only the enclosed Roman component in 451", () => {
  const old = show(base),
    draft = show(markDisplayCuts(base, 451, true));
  const hun = shape(old, 1685),
    rome = shape(old, 1681),
    after = shape(draft, 1685);
  expect(clip.intersection(hun, rome)).toEqual(clip.union(rome[6]));
  expect(clip.intersection(after, rome)).toEqual([]);
  const expected = structuredClone(hun);
  expected[4].push(rome[6][0].slice().reverse());
  expect(after).toEqual(expected);
  expect(clip.xor(clip.union(hun, rome), clip.union(after, rome))).toEqual([]);
  for (const [i, f] of old.entries())
    if (f.properties.row !== 1685)
      expect(draft[i].geometry).toEqual(f.geometry);
  for (const row of [1681, 1685])
    expect(displayCutNote(target(draft, row).properties)).toContain("귀속");
});
it("requires matching participants, year and review before publishing", () => {
  for (const y of [450, 452]) expect(markDisplayCuts(base, y, true)).toBe(base);
  for (const row of [1681, 1685]) {
    const missing = base.filter((f) => f.properties.row !== row);
    expect(markDisplayCuts(missing, 451, true)).toBe(missing);
  }
  expect(markDisplayCuts(base, 451) !== base).toBe(
    rules.find((r) => r.id === "hun-raetia-451")?.reviewed,
  );
});
