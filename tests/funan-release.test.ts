import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts, displayCutNote } from "../src/data/display-cuts";
it("keeps the Funan display note on just the approved pair and dates", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/555.topojson", "utf8")),
  );
  for (const year of [554, 555, 616, 617]) {
    expect(
      markDisplayCuts(rows, year)
        .filter((f) => displayCutNote(f.properties))
        .map((f) => f.properties.row)
        .sort(),
    ).toEqual(year >= 555 && year <= 616 ? [1959, 1976] : []);
  }
});
