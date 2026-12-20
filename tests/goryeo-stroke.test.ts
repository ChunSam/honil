import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { mergeYear } from "../src/data/merge";
import { fitRomanIslands } from "../src/data/roman-islands";
import { borderPaths } from "../src/globe/borders";
const overlays = JSON.parse(
  readFileSync("public/data/overlay/east-asia.geojson", "utf8"),
).features;
it.each([983, 990, 993, 996, 999])(
  "preserves Goryeo mainland dashes with offshore additions in %i",
  (y) => {
    const f = mergeYear([], overlays, y, new Set()).find(
      (r) => r.properties.id === "Q28208",
    )!;
    const fitted = fitRomanIslands([f])[0];
    if (fitted.geometry.type !== "MultiPolygon")
      throw Error("Expected supplements");
    const paths = borderPaths(fitted);
    expect(paths[0]).toEqual(borderPaths(f)[0]);
    expect(paths).toEqual(
      fitted.geometry.coordinates.map(([points]) => ({ points, dashed: true })),
    );
  },
);
