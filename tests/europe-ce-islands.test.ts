import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  markEasternIslands,
  beforeEastern,
  easternNotes,
  fitRomanIslands,
} from "../src/data/roman-islands";
const indices = [3913, 3914, 3915, 3698, 3699, 910];
it.each([1, 394, 395, 438, 439, 441, 476, 499])(
  "scopes the western islands to their verified source rows in %i",
  (year) => {
    const file = year === 438 ? 426 : year === 499 ? 490 : year;
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + file + ".topojson", "utf8"),
      ),
    );
    const preview = markEasternIslands(rows, year, true);
    const rules = preview
      .flatMap((f) => easternNotes(f.properties))
      .filter((r) => indices.includes(r.index));
    expect(rules.map((r) => r.index)).toEqual(year <= 438 ? indices : []);
    expect(
      rules.every((r) => r.owner === (year <= 394 ? "Q2277" : "Q42834")),
    ).toBe(true);
    const baseline = beforeEastern(preview, indices);
    expect(
      baseline
        .flatMap((f) => easternNotes(f.properties))
        .filter((r) => indices.includes(r.index)),
    ).toEqual([]);
    expect(
      baseline
        .flatMap((f) => easternNotes(f.properties))
        .filter((r) => [3911, 3912].includes(r.index)),
    ).toHaveLength(2);
    expect(
      markEasternIslands(rows, year)
        .flatMap((f) => easternNotes(f.properties))
        .filter((r) => indices.includes(r.index)),
    ).toEqual(rules.filter((r) => r.reviewed));
    expect(fitRomanIslands(preview)).toHaveLength(rows.length);
  },
);
