import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { easternNotes } from "../src/data/roman-islands";
import { displayCutNote } from "../src/data/display-cuts";
import {
  beforeEuropeCE,
  europeCEContacts,
} from "../scripts/boundaries/europe-ce-camera";
it.each([1, 394, 395, 439, 443, 451, 476, 490])(
  "isolates European changes in %i",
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
    const old = beforeEuropeCE(rows);
    const indices = (a: typeof rows) =>
      a.flatMap((f) => easternNotes(f.properties).map((r) => r.index));
    const keep = indices(old);
    expect(
      indices(rows)
        .filter((i) => !keep.includes(i))
        .sort(),
    ).toEqual(
      [
        881,
        888,
        890,
        891,
        894,
        895,
        902,
        906,
        3696,
        ...(year < 439 ? [3913, 3914, 3915, 3698, 3699, 910] : []),
      ].sort(),
    );
    for (const [i, f] of rows.entries()) {
      const note = displayCutNote(f.properties);
      if (year === 443 && [1675, 1676].includes(f.properties.row ?? -1)) {
        expect(note).toBeTruthy();
        expect(displayCutNote(old[i].properties)).toBeUndefined();
      } else expect(displayCutNote(old[i].properties)).toBe(note);
    }
    expect(europeCEContacts).toContainEqual([46.75, 5.83]);
  },
);
