import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { easternNotes } from "../src/data/roman-islands";
import {
  beforeAfricaCE,
  africaCEContacts,
} from "../scripts/boundaries/africa-ce-camera";
it.each([1, 394, 395, 490])(
  "isolates the five African islands in %i",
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
    const before = beforeAfricaCE(rows);
    const removed: number[] = [];
    for (const [i, f] of rows.entries()) {
      const prior = easternNotes(before[i].properties);
      const notes = easternNotes(f.properties);
      expect(prior).toEqual(
        notes.filter((r) => ![880, 3281, 878, 1787, 3280].includes(r.index)),
      );
      removed.push(
        ...notes.filter((r) => !prior.includes(r)).map((r) => r.index),
      );
    }
    expect(removed.sort((a, b) => a - b)).toEqual(
      year < 395 ? [878, 880, 1787, 3280, 3281] : [],
    );
    expect(africaCEContacts).toContainEqual([34.455, 2.57]);
  },
);
