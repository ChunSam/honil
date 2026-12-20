import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  easternNotes,
  markEasternIslands,
  fitRomanIslands,
  beforeMalta,
  beforeEastern,
  islandVersions,
} from "../src/data/roman-islands";
import { reviewedIslands } from "../scripts/reviewed-islands";
it.each([1, 394, 395, 441, 443, 490])(
  "limits Malta and Gozo to matching Roman rows in %i",
  (year) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const marked = markEasternIslands(rows, year, true);
    const select = (a: typeof rows) =>
      a.flatMap((f) =>
        easternNotes(f.properties).filter((r) => [880, 3281].includes(r.index)),
      );
    const draft = select(marked);
    expect(draft.map((r) => r.id)).toEqual(
      year < 395 ? ["empire-malta-ce", "empire-gozo-ce"] : [],
    );
    expect(select(beforeMalta(marked))).toEqual([]);
    expect(select(markEasternIslands(rows, year))).toEqual(
      reviewedIslands({ coast: "", rules: draft }).rules,
    );
    for (const r of draft)
      expect(islandVersions(year).includes("island:" + r.id)).toBe(r.reviewed);
    if (year >= 395) return;
    const owner = marked.find((f) => f.properties.id === "Q2277")!;
    const newGeo = fitRomanIslands(beforeEastern([owner], [878, 1787, 3280]))[0]
      .geometry;
    expect(newGeo.coordinates).toHaveLength(
      owner.geometry.coordinates.length + 1,
    );
    expect(newGeo.coordinates.at(-1)).toEqual([draft[1].ring]);
  },
);
