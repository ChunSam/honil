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
const base = toPolities(read("1482.topojson"));
const atlas = read("coast.json");
const show = (rows: typeof base) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const target = (rows: typeof base, row: number) =>
  rows.find((f) => f.properties.row === row)!;
const shape = (rows: typeof base, row: number) =>
  target(rows, row).geometry.coordinates as MultiPolygon;
it.each([1482, 1485, 1486])(
  "preserves every existing ring and cuts only the enclosed Tver component in 1482–1486 at %i",
  (year) => {
    // Keep the simultaneous Provence repair in both views. Withhold Tver
    // during selection only, then restore the exact original row for rendering.
    const index = base.findIndex((f) => f.properties.row === 7213);
    const baseline = markDisplayCuts(
      base.filter((_, i) => i !== index),
      year,
      true,
    ).slice();
    baseline.splice(index, 0, base[index]);
    const old = show(baseline),
      draft = show(markDisplayCuts(base, year, true));
    const moscow = shape(old, 7219),
      tver = target(old, 7213).geometry.coordinates as Polygon,
      after = shape(draft, 7219);
    expect(target(old, 7236).geometry).not.toEqual(target(base, 7236).geometry);
    expect(clip.intersection(moscow, tver)).toEqual(clip.union(tver));
    expect(clip.intersection(after, tver)).toEqual([]);
    const expected = structuredClone(moscow);
    expected[3].push(tver[0].slice().reverse());
    expect(after).toEqual(expected);
    expect(clip.xor(clip.union(moscow, tver), clip.union(after, tver))).toEqual(
      [],
    );
    for (const [i, f] of old.entries())
      if (f.properties.row !== 7219)
        expect(draft[i].geometry).toEqual(f.geometry);
    for (const row of [7213, 7219])
      expect(displayCutNote(target(draft, row).properties)).toContain("귀속");
  },
);
it("requires matching participants, year and review before publishing", () => {
  for (const y of [1481, 1487])
    expect(markDisplayCuts(base, y, true)).toBe(base);
  for (const row of [7213, 7219]) {
    const missing = base.filter((f) => f.properties.row !== row);
    const marked = markDisplayCuts(missing, 1482, true);
    const other = row === 7213 ? 7219 : 7213;
    expect(target(marked, other)).toBe(target(missing, other));
    expect(displayCutNote(target(marked, other).properties)).toBeUndefined();
    expect(target(marked, 7236)).not.toBe(target(missing, 7236));
  }
  expect(target(markDisplayCuts(base, 1482), 7219) !== target(base, 7219)).toBe(
    rules.find((r) => r.id === "moscow-tver-1482")?.reviewed,
  );
});
