import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { markDisplayCuts } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon } from "polygon-clipping";
const read = (p: string) =>
  JSON.parse(readFileSync("public/data/" + p, "utf8"));
it.each([
  [207, "Q216786", "Q867782"],
  [353, "Q11774", "Q466803"],
  [347, "Q11774", "Q466803"],
  [476, "Q11774", "Q6737189"],
] as const)(
  "keeps distinct selectable neighbours in %i",
  (year, left, right) => {
    const atlas = read("base/coast.json");
    const merged = mergeYear(
      toPolities(read("base/" + year + ".topojson")),
      read("overlay/east-asia.geojson").features,
      year,
      new Set(),
    );
    const overlap = (preview: boolean) => {
      const shown = shoreFit(
        displayBorders(markDisplayCuts(merged, year, preview)),
        (x, y) => isLand(atlas, x, y),
      );
      const shape = (id: string) =>
        shown.find((r) => r.properties.id === id)!.geometry
          .coordinates as MultiPolygon;
      return clip.intersection(shape(left), shape(right));
    };
    expect(overlap(true)).toEqual([]);
    expect(overlap(false)).toEqual([]);
  },
);
it.each([
  [347, "Q466803"],
  [476, "Q6737189"],
  [480, "Q6737189"],
] as const)(
  "preserves the union and all distant components in %i",
  (year, other) => {
    const atlas = read("base/coast.json");
    const base = toPolities(read("base/" + year + ".topojson"));
    const show = (rows: typeof base) =>
      shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
    const before = show(base),
      after = show(markDisplayCuts(base, year, true));
    const shape = (a: typeof base, id: string) =>
      a.find((f) => f.properties.id === id)!.geometry
        .coordinates as MultiPolygon;
    const g = shape(before, "Q11774"),
      h = shape(after, "Q11774"),
      k = shape(before, other);
    expect(shape(after, other)).toEqual(k);
    expect(h.filter((_, i) => i !== 1)).toEqual(g.filter((_, i) => i !== 1));
    expect(clip.intersection(g, k).length).toBeGreaterThan(0);
    expect(clip.intersection(h, k)).toEqual([]);
    expect(clip.xor(clip.union(g, k), clip.union(h, k))).toEqual([]);
  },
);
