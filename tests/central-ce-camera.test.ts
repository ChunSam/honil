import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { displayBorders } from "../src/globe/border-display";
import { isLand, shoreFit } from "../src/globe/shore-fit";
import {
  beforeCentralCE,
  centralContacts,
} from "../scripts/boundaries/central-ce-camera";
const read = (name: string) =>
  JSON.parse(readFileSync("public/data/base/" + name, "utf8"));
it.each([387, 451, 1482])(
  "replays the unmodified source feature for %i",
  (year) => {
    const atlas = read("coast.json"),
      rows = toPolities(read(year + ".topojson"));
    const show = (a: typeof rows) =>
      shoreFit(displayBorders(a), (x, y) => isLand(atlas, x, y));
    const merged = mergeYear(rows, [], year, new Set());
    const before = show(beforeCentralCE(merged)),
      after = show(merged);
    const row = year === 1482 ? 7219 : year === 451 ? 1685 : 1480;
    const find = (a: typeof rows) =>
      a.find((f) => f.properties.row === row)!.geometry;
    const expected = structuredClone(find(after));
    if (expected.type !== "MultiPolygon") throw Error("Missing components");
    if (year === 1482) {
      expect(expected.coordinates[3]).toHaveLength(2);
      expected.coordinates[3].pop();
    } else if (year === 451) {
      expect(expected.coordinates[4]).toHaveLength(2);
      expected.coordinates[4].pop();
    } else {
      const original = find(rows);
      if (original.type !== "MultiPolygon") throw Error("Missing raw triangle");
      expected.coordinates.push(original.coordinates[2]);
    }
    expect(find(before)).toEqual(expected);
    expect(find(before)).not.toEqual(find(after));
    expect(before.filter((f) => f.properties.row !== row)).toEqual(
      after.filter((f) => f.properties.row !== row),
    );
  },
);
it("pins Caspian, Altai and Raetia contacts", () => {
  expect([259, 287, 386, 410, 450, 452].flatMap(centralContacts)).toEqual([]);
  for (const y of [260, 286])
    expect(centralContacts(y)).toEqual([[40.75, 49.75]]);
  for (const y of [387, 409]) expect(centralContacts(y)).toEqual([[50.98, 83]]);
  expect(centralContacts(451)).toContainEqual([48.6, 11.9]);
});
