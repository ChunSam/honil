import { it, expect } from "vitest";
import { markRomanIslands, romanNotes } from "../src/data/roman-islands";
import type { PolityFeature } from "../src/data/loader";
const make = (id: string, row: number) =>
  ({ properties: { id, row, source: "cliopatria" } }) as PolityFeature;
it("scopes all six approved recipes by date, polity and source row", () => {
  for (const [y, id, r, n] of [
    [-226, "Q17167", 661, 1],
    [-225, "Q17167", 661, 3],
    [-212, "Q17167", 700, 3],
    [-210, "Q17167", 713, 4],
    [-32, "Q17167", 1023, 6],
    [-31, "Q2277", 1033, 6],
    [-1, "Q2277", 1057, 6],
    [1, "Q2277", 1057, 0],
    [-210, "Q2277", 713, 0],
    [-210, "Q17167", 99999, 0],
  ] as const) {
    const a = [make(id, r)];

    const b = markRomanIslands(a, y);
    expect(romanNotes(b[0].properties)).toHaveLength(n);
    expect(romanNotes(a[0].properties)).toHaveLength(0);
  }
});
it("previews Elba separately from Mallorca and Menorca", () => {
  for (const [year, row, n] of [
    [-247, 620, 0],
    [-239, 632, 1],
    [-111, 875, 4],
    [-110, 882, 6],
    [-1, 1057, 6],
  ] as const) {
    const rows = [make(year === -1 ? "Q2277" : "Q17167", row)];
    expect(
      romanNotes(markRomanIslands(rows, year, true)[0].properties),
    ).toHaveLength(n);
  }
});
