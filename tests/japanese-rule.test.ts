import { expect, it } from "vitest";
import { geoContains } from "d3-geo";
import clipping from "polygon-clipping";
import {
  parseRecipes,
  validate,
  relabelConflicts,
} from "../scripts/overlay/validate";
import type { Layers, Point } from "../scripts/overlay/assemble";
import { mergeYear, normalizeBase, runtimeOverlays } from "../src/data/merge";
import { spanText } from "../src/panel/selection";
import recipe from "../data-src/overlay/japanese-rule-1910.json";
import anchors from "./fixtures/korea-1946.json";
import fixture from "./fixtures/japanese-rule.json";

const { features, issues } = validate(
  parseRecipes([{ file: recipe.properties.id, text: JSON.stringify(recipe) }]),
  anchors.places as unknown as Record<string, Point>,
  { rivers: anchors.rivers, coasts: fixture.coasts } as unknown as Layers,
  new Map([["Q188712", { polityFrom: 1868, polityTo: 1945 }]]),
);
const korea: Record<string, Point> = {
  서울: [126.978, 37.566],
  부산: [129.075, 35.18],
  평양: [125.76, 39.04],
  회령: [129.75, 42.433333333333],
  // South-east of the coarse early boundary. See the city-centre caveat in the review.
  신의주: [124.45, 40.05],
  제주: [126.55, 33.38],
  울릉도: [130.85639, 37.50111],
};
const outside: Record<string, Point> = {
  Shenyang: [123.43, 41.8],
  Changchun: [125.32, 43.9],
  Lushun: [121.26, 38.81],
  Tokyo: [139.69, 35.69],
  Tsushima: [129.33, 34.42],
  Taipei: [121.56, 25.04],
  Sakhalin: [142.74, 46.96],
  독도: [131.86667, 37.24167],
};
it.each([1911, 1920, 1940, 1945] as const)(
  "separates colonial Korea from Japan in %i",
  (year) => {
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    const coordinates = fixture.epochs[year];
    const base = normalizeBase([
      {
        type: "Feature",
        geometry: { type: "MultiPolygon", coordinates },
        properties: {
          id: "Q188712",
          name: "Empire of Japan",
          wikidata: "Q188712",
          wikipedia: "",
          from: year,
          to: year,
          polityFrom: 1868,
          polityTo: 1945,
        },
      },
    ]);
    expect(relabelConflicts(features, base, year)).toEqual([]);
    for (const other of [1910, 1946])
      expect(mergeYear(base, features, other, null)).toBe(base);
    const rows = mergeYear(base, features, year, null);
    expect(
      mergeYear(base, runtimeOverlays(features, false), year, null),
    ).toEqual(recipe.properties.reviewed ? rows : base);
    const ids = (list: typeof rows, pt: Point) =>
      list.filter((r) => geoContains(r, pt)).map((r) => r.properties.id);
    for (const [site, pt] of Object.entries(korea))
      expect(ids(rows, pt), site).toEqual(["Q503585"]);
    if (year >= 1932) expect(ids(rows, [124.4, 40.1])).toEqual(["Q503585"]);
    for (const [site, pt] of Object.entries(outside))
      expect(ids(rows, pt), site).toEqual(ids(base, pt));
    const [rest, inside] = rows;
    expect(rest.properties).toEqual(base[0].properties);
    expect(inside.properties.name).toBe("일제 강점기의 한국");
    expect(spanText(inside.properties)).toEqual({
      lifespan: "존속 기간: 1910년 ~ 1945년",
      border: "이 경계: 1911년 ~ 1945년",
    });
    const left = rest.geometry.coordinates as clipping.MultiPolygon;
    const taken = inside.geometry.coordinates as clipping.MultiPolygon;
    expect(taken).toHaveLength(3);
    expect(left).toHaveLength(coordinates.length - (year < 1932 ? 2 : 1));
    expect(clipping.intersection(left, taken)).toEqual([]);
    expect(
      clipping.xor(
        clipping.union(left, taken),
        clipping.union(coordinates as clipping.MultiPolygon, [
          fixture.coasts[0] as clipping.Ring,
        ]),
      ),
    ).toEqual([]);
  },
);

it("rejects an island supplement if a base row already maps the island", () => {
  expect(
    relabelConflicts(
      features,
      [
        {
          geometry: { type: "Polygon", coordinates: fixture.coasts },
          properties: { id: "other", wikidata: "" },
        },
      ],
      1911,
    ),
  ).toEqual([recipe.properties.id + " island overlaps base land"]);
});
