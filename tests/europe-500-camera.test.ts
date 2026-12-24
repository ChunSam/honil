import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  europe500Contacts,
  beforeEurope500,
} from "../scripts/boundaries/europe-500-camera";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
it("keeps the overlapping Frankish 886 controls in the European baseline", () => {
  const read = (file: string) =>
    JSON.parse(readFileSync("public/data/base/" + file, "utf8"));
  const atlas = read("coast.json");
  const rows = mergeYear(toPolities(read("886.topojson")), [], 886, new Set());
  const pieces = (list: typeof rows) =>
    shoreFit(displayBorders(list), (x, y) => isLand(atlas, x, y)).find(
      (f) => f.properties.row === 3288,
    )!.geometry.coordinates.length;
  expect(pieces(beforeEurope500(rows))).toBe(7);
  expect(pieces(rows)).toBe(4);
});
it("covers review sites including the Ebro and the internal Frankish seam", () => {
  expect(europe500Contacts(680)).toContainEqual([40.86, 0.8]);
  expect(europe500Contacts(710)).toContainEqual([45.1, 6.31]);
  expect(europe500Contacts(555)).toContainEqual([39, 16]);
  expect(europe500Contacts(926)).toContainEqual([66.16, -23.2]);
});
