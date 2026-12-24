import tunisian from "../data-src/tunisian-islands.json" with { type: "json" };
import maltese from "../data-src/maltese-islands.json" with { type: "json" };
import greek from "../data-src/greek-islands.json" with { type: "json" };
import italian from "../data-src/italian-balearic-islands.json" with { type: "json" };
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  markEasternIslands,
  easternNotes,
  fitRomanIslands,
  beforeWestCE,
  beforeEastern,
} from "../src/data/roman-islands";
import clip, { type MultiPolygon } from "polygon-clipping";

it.each([1, 394, 395, 499])(
  "keeps seven main islands and all surrounding components distinct in %i",
  (year) => {
    const owner = year < 395 ? "Q2277" : "Q12544";
    const file = year === 499 ? 490 : year;
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + file + ".topojson", "utf8"),
      ),
    ).filter((f) => f.properties.id === owner);
    expect(rows).toHaveLength(1);
    const exclude = [
      ...italian.rules,
      ...greek.rules,
      ...tunisian.rules,
      ...maltese.rules,
    ].map((r) => r.index);
    const marked = beforeEastern(markEasternIslands(rows, year, true), exclude);
    const rules = easternNotes(marked[0].properties);
    expect(rules.map((r) => r.index)).toEqual([
      3911, 3912, 43, 884, 892, 3694, 3697,
    ]);
    expect(fitRomanIslands(beforeWestCE(marked))).toEqual(rows);
    const after = fitRomanIslands(marked)[0].geometry
      .coordinates as MultiPolygon;
    const before = rows[0].geometry.coordinates as MultiPolygon;
    expect(after.length).toEqual(before.length);
    const ids = rules.map(
      (r) =>
        (r.parts as Partial<Record<number, number>>)[rows[0].properties.row!],
    );
    for (const [j, p] of after.entries()) {
      const i = ids.indexOf(j);
      if (i < 0) {
        expect(p).toEqual(before[j]);
        continue;
      }
      const island = rules[i];
      expect(
        clip.xor(
          p,
          clip.union(before[j], [island.ring] as MultiPolygon[number]),
        ),
      ).toEqual([]);
    }
    expect(markEasternIslands(rows, year < 395 ? 395 : 394, true)).toBe(rows);
    // The source row for 490–509 spans two sets of display rules.
    const next = markEasternIslands(rows, 500, true);
    if (year !== 499) expect(next).toBe(rows);
    else {
      expect(easternNotes(next[0].properties).map((r) => r.id)).toEqual([
        "byzantine-crete-500",
        "byzantine-cyprus-500",
        "byzantine-lesbos-500",
        "byzantine-kos-500",
        "byzantine-ikaria-500",
        "byzantine-rhodes-500",
        "byzantine-chios-500",
        "med-kythera-500",
        "med-naxos-500",
        "med-tinos-500",
        "med-kythnos-500",
        "med-zakynthos-500",
        "med-andros-500",
        "med-skyros-500",
        "med-lemnos-500",
        "med-kefalonia-500",
      ]);
      expect(markEasternIslands(rows, 510, true)).toBe(rows);
    }
    expect(
      easternNotes(
        beforeEastern(markEasternIslands(rows, year), exclude)[0].properties,
      ),
    ).toEqual(rules.filter((r) => r.reviewed));
  },
);
