import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { geoArea, geoContains } from "d3-geo";
import { toPolities } from "../src/data/loader";
import {
  beforeEastern,
  fitRomanIslands,
  markEasternIslands,
  islandVersions,
} from "../src/data/roman-islands";
const names = [
  "shikoku",
  "sado",
  "tsushima-north",
  "tsushima-south",
  "iki",
  "dogo",
];
it("verifies six independent islands in both modes", () => {
  for (let y = 500; y <= 999; y++)
    for (const preview of [false, true]) {
      const active = islandVersions(y, preview).filter((k) =>
        names.some((n) => k.endsWith("-" + n)),
      );
      expect(active).toEqual(
        y >= 710
          ? names.map(
              (n) => (y <= 792 ? "island:nara-710-" : "island:heian-793-") + n,
            )
          : [],
      );
    }
});
it.each([710, 793, 814])(
  "keeps existing polygons intact and adds pickable land in %i",
  (year) => {
    const base = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const owner = (omit: boolean) =>
      fitRomanIslands(
        beforeEastern(
          beforeEastern(
            markEasternIslands(base, year),
            [1316, 1051, 1052, 1053, 1054, 1057],
          ),
          omit ? [6732, 3748, 1063, 1060, 1058, 1066] : [],
        ),
      ).find((f) => f.properties.id === (year === 710 ? "Q189178" : "Q193292"))!
        .geometry;
    const before = owner(true),
      after = owner(false);
    const parts =
      before.type === "Polygon" ? [before.coordinates] : before.coordinates;
    if (after.type !== "MultiPolygon") throw Error("Missing island components");
    expect(after.coordinates.slice(0, parts.length)).toEqual(parts);
    expect(after.coordinates.length).toBe(parts.length + 6);
    const points = [
      [133.55, 33.8],
      [138.4, 38.03],
      [129.35, 34.5],
      [129.25, 34.2],
      [129.71, 33.78],
      [133.29, 36.25],
    ];
    for (const [i, coordinates] of after.coordinates
      .slice(parts.length)
      .entries()) {
      const island = { type: "Polygon" as const, coordinates };
      expect(geoArea(island)).toBeLessThan(0.001);
      expect(geoContains(island, points[i] as [number, number])).toBe(true);
      expect(geoContains(island, [0, 0])).toBe(false);
    }
  },
);
