import { expect, it } from "vitest";
import { geoContains } from "d3-geo";
import type { PolityFeature } from "../src/data/loader";
import { mergeYear, normalizeBase, runtimeOverlays } from "../src/data/merge";
import { parseRecipes, validate } from "../scripts/overlay/validate";
import type { Layers, Point } from "../scripts/overlay/assemble";
import { exteriorBorders } from "../src/globe/borders";
import imjin from "../data-src/overlay/joseon-1595.json";
import byeongja from "../data-src/overlay/joseon-1636.json";
import anchors from "./fixtures/korea-1946.json";
import fixture from "./fixtures/war-years.json";

const { features, issues } = validate(
  parseRecipes(
    [imjin, byeongja].map((recipe) => ({
      file: recipe.properties.id,
      text: JSON.stringify(recipe),
    })),
  ),
  anchors.places as unknown as Record<string, Point>,
  { rivers: anchors.rivers, coasts: [] } as unknown as Layers,
  new Map(
    Object.values(fixture.epochs)
      .flat()
      .map(({ properties: p }) => [
        p.id,
        { polityFrom: p.polityFrom, polityTo: p.polityTo },
      ]),
  ),
);
const sites: Record<string, Point> = {
  서울: [126.978, 37.566],
  개성: [126.55, 37.97],
  대구: [128.6, 35.87],
  경주: [129.22, 35.85],
  부산: [129.05, 35.23],
};
const outside: Record<string, Point> = {
  Tokyo: [139.69, 35.69],
  Kyushu: [130.7, 32.8],
  Tsushima: [129.33, 34.42],
  Shenyang: [123.43, 41.8],
  Yanji: [129.51, 42.91],
};
function ids(rows: PolityFeature[], point: Point) {
  return rows.filter((f) => geoContains(f, point)).map((f) => f.properties.id);
}
it.each([1595, 1599, 1636, 1639])("restores Joseon in %i", (year) => {
  expect(issues.filter((i) => i.level === "error")).toEqual([]);
  const early = year < 1600;
  const recipe = early ? imjin : byeongja;
  const base = normalizeBase(
    fixture.epochs[early ? 1595 : 1636] as PolityFeature[],
  );
  const rows = mergeYear(base, features, year, null);
  expect(mergeYear(base, runtimeOverlays(features, false), year, null)).toEqual(
    recipe.properties.reviewed ? rows : base,
  );
  for (const other of early ? [1594, 1600] : [1635, 1640])
    expect(mergeYear(base, features, other, null)).toBe(base);
  expect(ids(base, sites.서울)).toEqual([early ? "Q319531" : "Q1062546"]);
  for (const [site, p] of Object.entries(sites))
    expect(ids(rows, p), site).toEqual(["Q28179"]);
  for (const [site, p] of Object.entries(outside))
    expect(ids(rows, p), site).toEqual(ids(base, p));
  const joseon = rows.filter((f) => f.properties.wikidata === "Q28179");
  expect(joseon).toHaveLength(2);
  expect(joseon.find((f) => f.properties.relabel)?.properties).toMatchObject({
    id: "Q28179",
    name: "조선",
    polityFrom: 1395,
    polityTo: 1897,
  });
  if (!early) expect(ids(rows, [126.596, 37.61])).toEqual(["Q28179"]);
  const borders = exteriorBorders(rows);
  expect(borders.size).toBe(2);
  const seen = new Set<string>();
  const shared = new Set<string>();
  const edges = new Set<string>();
  for (const { geometry: g } of joseon) {
    const rings = g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
    for (const ring of rings)
      for (let i = 1; i < ring.length; i++) {
        const key = [ring[i - 1].join(), ring[i].join()].sort().join("|");
        if (edges.has(key)) shared.add(key);
        edges.add(key);
      }
  }
  expect(shared.size).toBe(early ? 14 : 42);
  for (const row of joseon) {
    const paths = borders.get(row)!;
    expect(paths.length).toBeGreaterThan(0);
    for (const { points } of paths)
      for (let i = 1; i < points.length; i++) {
        const key = [points[i - 1].join(), points[i].join()].sort().join("|");
        expect(shared.has(key)).toBe(false);
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
  }
  // In 1636 river crossings also split base edges, exposing only their
  // exterior portions. Count the remaining edges, including the coasts.
  expect(seen.size).toBe(early ? 93 : 409);
});
