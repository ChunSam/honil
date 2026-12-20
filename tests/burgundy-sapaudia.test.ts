import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts, displayCutNote } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon, type Polygon } from "polygon-clipping";
import rules from "../data-src/display-cuts.json";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
const base = toPolities(read("443.topojson"));
const atlas = read("coast.json");
const show = (rows: typeof base) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const target = (rows: typeof base, row: number) =>
  rows.find((f) => f.properties.row === row)!;
const shape = (rows: typeof base, row: number) =>
  target(rows, row).geometry.coordinates as MultiPolygon;
it.each([443, 449, 450])(
  "preserves every existing ring and cuts only the enclosed Burgundian component in 443–450 at %i",
  (year) => {
    const old = show(base),
      draft = show(markDisplayCuts(base, year, true));
    const western = shape(old, 1675),
      burgundy = target(old, 1676).geometry.coordinates as Polygon,
      after = shape(draft, 1675);
    expect(clip.intersection(western, burgundy)).toEqual(clip.union(burgundy));
    expect(clip.intersection(after, burgundy)).toEqual([]);
    const expected = structuredClone(western);
    expected[3].push(burgundy[0].slice().reverse());
    expect(after).toEqual(expected);
    expect(
      clip.xor(clip.union(western, burgundy), clip.union(after, burgundy)),
    ).toEqual([]);
    for (const [i, f] of old.entries())
      if (f.properties.row !== 1675)
        expect(draft[i].geometry).toEqual(f.geometry);
    for (const row of [1676, 1675])
      expect(displayCutNote(target(draft, row).properties)).toContain("귀속");
  },
);
it("requires matching participants, year and review before publishing", () => {
  for (const y of [442, 451]) expect(markDisplayCuts(base, y, true)).toBe(base);
  for (const row of [1676, 1675]) {
    const missing = base.filter((f) => f.properties.row !== row);
    expect(markDisplayCuts(missing, 443, true)).toBe(missing);
  }
  expect(markDisplayCuts(base, 443) !== base).toBe(
    rules.find((r) => r.id === "burgundy-sapaudia-443")?.reviewed,
  );
});
