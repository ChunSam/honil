import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon } from "polygon-clipping";
const get = (name: string) =>
  JSON.parse(readFileSync("public/data/base/" + name, "utf8"));
it.each([
  [306, 1350, 1362],
  [353, 1412, 1424],
  [490, 1800, 1806],
])("restores quantified junctions in %i", (year, s, d) => {
  const atlas = get("coast.json");
  const shown = shoreFit(
    displayBorders(toPolities(get(year + ".topojson"))),
    (x, y) => isLand(atlas, x, y),
  );
  const shape = (n: number) => {
    const g = shown.find((r) => r.properties.row === n)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  expect(clip.intersection(shape(s), shape(d))).toEqual([]);
});
