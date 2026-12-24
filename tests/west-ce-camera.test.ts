import tunisian from "../data-src/tunisian-islands.json" with { type: "json" };
import maltese from "../data-src/maltese-islands.json" with { type: "json" };
import greek from "../data-src/greek-islands.json" with { type: "json" };
import italian from "../data-src/italian-balearic-islands.json" with { type: "json" };
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { beforeWestCE, easternNotes } from "../src/data/roman-islands";
import { westContacts } from "../scripts/boundaries/west-ce-camera";
it.each([1, 394, 395, 490])(
  "isolates seven western masks for the baseline in %i",
  (year) => {
    const rows = mergeYear(
      toPolities(
        JSON.parse(
          readFileSync("public/data/base/" + year + ".topojson", "utf8"),
        ),
      ),
      [],
      year,
      new Set(),
    );
    const before = beforeWestCE(rows);
    const western = year < 395 ? "Q2277" : "Q12544";
    const indices = rows.flatMap((f) =>
      f.properties.id === western
        ? easternNotes(f.properties).map((r) => r.index)
        : [],
    );
    const keep = [
      ...italian.rules,
      ...greek.rules,
      ...maltese.rules,
      ...tunisian.rules,
    ].map((r) => r.index);
    expect(indices.filter((i) => !keep.includes(i))).toEqual([
      3911, 3912, 43, 884, 892, 3694, 3697,
    ]);
    for (const [i, f] of rows.entries())
      if (f.properties.id === western)
        expect(easternNotes(before[i].properties)).toEqual(
          easternNotes(f.properties).filter((r) => keep.includes(r.index)),
        );
      else expect(before[i]).toBe(f);
    expect(westContacts).toContainEqual([14.975, 38.364]);
    expect(westContacts).toContainEqual([36.805, 27.129]);
    expect(westContacts).toContainEqual([38.52, 26.22]);
  },
);
