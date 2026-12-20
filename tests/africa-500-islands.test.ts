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
it.each([500, 534, 536, 800, 866, 870, 911])(
  "limits Malta and Gozo to matching Byzantine rows in %i",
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
      year >= 536 && year < 870
        ? ["byzantine-malta-536", "byzantine-gozo-536"]
        : [],
    );
    expect(select(beforeMalta(marked))).toEqual([]);
    expect(select(markEasternIslands(rows, year))).toEqual(
      reviewedIslands({ coast: "", rules: draft }).rules,
    );
    for (const r of draft)
      expect(islandVersions(year).includes("island:" + r.id)).toBe(r.reviewed);
    if (year < 536 || year >= 870) return;
    const owner = marked.find((f) => f.properties.id === "Q12544")!;
    const newGeo = fitRomanIslands(
      beforeEastern(
        [owner],
        easternNotes(owner.properties)
          .filter((r) => ![880, 3281].includes(r.index))
          .map((r) => r.index),
      ),
    )[0].geometry;
    expect(newGeo.coordinates).toHaveLength(
      owner.geometry.coordinates.length + 1,
    );
    expect(newGeo.coordinates.at(-1)).toEqual([draft[1].ring]);
  },
);
