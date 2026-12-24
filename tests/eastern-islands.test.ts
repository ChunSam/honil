import { it, expect } from "vitest";
import type { PolityFeature } from "../src/data/loader";
import {
  beforeMalta,
  beforeEastern,
  markEasternIslands,
  easternNotes,
  markRomanIslands,
  romanNotes,
} from "../src/data/roman-islands";
it("separates dated Cretan and Cypriot fills and preserves western island marks", () => {
  for (const [year, id, row, n] of [
    [-291, "Q2320005", 516, 1],
    [-64, "Q2320005", 916, 1],
    [-63, "Q2320005", 916, 0],
    [-50, "Q17167", 996, 2],
    [-49, "Q17167", 998, 2],
    [-48, "Q17167", 999, 1],
    [-40, "Q17167", 1014, 0],
    [-31, "Q2320005", 1036, 0],
    [-30, "Q2277", 1037, 0],
    [-27, "Q2277", 1044, 2],
    [-1, "Q2277", 1057, 2],
    [1, "Q2277", 1057, 0],
    [-27, "Q17167", 1044, 0],
  ] as const) {
    const a = markRomanIslands(
      [{ properties: { id, row, source: "cliopatria" } } as PolityFeature],
      year,
    );
    const b = beforeMalta(markEasternIslands(a, year));
    const previous = beforeEastern(b);
    expect(easternNotes(previous[0].properties)).toEqual([]);
    expect(romanNotes(previous[0].properties)).toEqual(
      romanNotes(a[0].properties),
    );
    expect(
      easternNotes(
        beforeMalta(markEasternIslands(a, year, true))[0].properties,
      ),
    ).toEqual(easternNotes(b[0].properties));
    expect(easternNotes(b[0].properties)).toHaveLength(n);
    expect(romanNotes(b[0].properties)).toEqual(romanNotes(a[0].properties));
    expect(easternNotes(a[0].properties)).toHaveLength(0);
  }
});
