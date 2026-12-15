import { expect, it } from "vitest";
import { geoContains } from "d3-geo";
import clipping from "polygon-clipping";
import north from "../data-src/overlay/soviet-1946.json";
import south from "../data-src/overlay/usamgik-1946.json";
import {
  parseRecipes,
  validate,
  relabelConflicts,
} from "../scripts/overlay/validate";
import type { Layers, Point } from "../scripts/overlay/assemble";
import { mergeYear, normalizeBase, runtimeOverlays } from "../src/data/merge";
import type { PolityFeature } from "../src/data/loader";
import { spanText } from "../src/panel/selection";
import fixture from "./fixtures/korea-1946.json";

// CI runs before build:data. Keep the two decoded regional excerpts offline.
const { features, issues } = validate(
  parseRecipes(
    [north, south].map((recipe) => ({
      file: recipe.properties.id,
      text: JSON.stringify(recipe),
    })),
  ),
  fixture.places as unknown as Record<string, Point>,
  { rivers: fixture.rivers, coasts: [] } as unknown as Layers,
  new Map(
    ["Q30", "Q15180"].map((id) => [id, { polityFrom: 1946, polityTo: 1947 }]),
  ),
);
const probes: Record<string, Point[]> = {
  미군정: [
    [126.978, 37.566],
    [129.075, 35.18],
    [126.55, 33.38],
    [126.852, 35.16],
  ],
  소련군정: [
    [125.76, 39.04],
    [127.44, 39.15],
    [127.54, 39.92],
    [124.4, 40.1],
    [129.75, 42.433333333333],
  ],
  Q15180: [
    [123.43, 41.8],
    [129.51, 42.91],
    [126.64, 45.76],
    [131.88, 43.12],
  ],
  Q30: [
    [139.69, 35.69],
    [127.68, 26.21],
    [130.7, 32.8],
  ],
};
it.each([1946, 1947] as const)(
  "partitions Korea without moving the base dividing line in %i",
  (year) => {
    const base = normalizeBase(
      Object.entries(fixture.epochs[year]).map(([id, coordinates]) => ({
        type: "Feature",
        geometry: { type: "MultiPolygon", coordinates },
        properties: {
          id,
          name: id,
          wikidata: id,
          wikipedia: "",
          from: year,
          to: year,
          polityFrom: 1946,
          polityTo: 1947,
        },
      })),
    );
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    expect(relabelConflicts(features, base)).toEqual([]);
    for (const other of [1945, 1948])
      expect(mergeYear(base, features, other, null)).toBe(base);
    // Production keeps exactly the reviewed recipes.
    const production = runtimeOverlays(features, false);
    expect(production.map((f) => f.properties.id).sort()).toEqual(
      features
        .filter((f) => f.properties.reviewed === true)
        .map((f) => f.properties.id)
        .sort(),
    );
    if (!production.length)
      expect(mergeYear(base, production, year, null)).toBe(base);
    const rows = mergeYear(base, features, year, null);
    const names = (rows: PolityFeature[], pt: Point) =>
      rows.filter((f) => geoContains(f, pt)).map((f) => f.properties.name);
    for (const [name, points] of Object.entries(probes))
      for (const pt of points)
        expect(names(rows, pt), String(pt)).toEqual([name]);
    const tsushima: Point = [129.33, 34.42];
    expect(names(rows, tsushima)).toEqual(names(base, tsushima));
    const shape = (row: PolityFeature) =>
      row.geometry.coordinates as clipping.MultiPolygon | clipping.Polygon;
    for (const original of base) {
      const id = original.properties.id;
      const rest = rows.find((f) => f.properties.id === id)!;
      const inside = rows.find(
        (f) => f.properties.name === (id === "Q30" ? "미군정" : "소련군정"),
      )!;
      expect(spanText(inside.properties)).toEqual({
        lifespan: "존속 기간: 1945년 ~ 1948년",
        border: "이 경계: 1946년 ~ 1947년",
      });
      expect(rest.properties).toEqual(original.properties);
      expect(inside.properties.unsupportedShare).toBeCloseTo(
        id === "Q30" ? 0 : 0.03878,
        4,
      );
      expect(clipping.intersection(shape(rest), shape(inside))).toEqual([]);
      expect(
        clipping.xor(
          shape(original),
          clipping.union(shape(rest), shape(inside)),
        ),
      ).toEqual([]);
    }
  },
);
