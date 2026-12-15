import { expect, it } from "vitest";
import { geoContains } from "d3-geo";
import clipping from "polygon-clipping";
import { parseRecipes, validate } from "../scripts/overlay/validate";
import type { Layers, Point } from "../scripts/overlay/assemble";
import { mergeYear } from "../src/data/merge";
import input from "../data-src/overlay/goguryeo-south-han.json";
import fixture from "./fixtures/han-buffer.json";

// CI runs before build:data. The two local Cliopatria outlines are identical
// in the 479, 480 and 490 epochs. See the fixture for extent and credits.
const ids = ["Q28370", "Q28428"];
const places = fixture.places as unknown as Record<string, Point>;
const base = ids.map((id, i) => ({
  type: "Feature" as const,
  properties: {
    id,
    wikidata: id,
    from: 476,
    to: 522,
    polityFrom: 400,
    polityTo: 550,
    name: id,
    wikipedia: "",
  },
  geometry: { type: "Polygon" as const, coordinates: [fixture.parts[i]] },
}));
function build(points = places) {
  const recipes = parseRecipes([
    { file: "han.json", text: JSON.stringify(input) },
  ]);
  return validate(
    recipes,
    points,
    { rivers: fixture.rivers, coasts: fixture.coasts } as unknown as Layers,
    new Map(ids.map((id) => [id, { polityFrom: 400, polityTo: 550 }])),
    new Map(),
    [{ id: input.properties.theory, from: 479, to: 500 }],
  );
}

it("requires both south-bank evidence sites to be inside the mask", () => {
  for (const id of ["Q11282530", "Q6899474"]) {
    const result = build({ ...places, [id]: places.Q4673559 });
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        level: "error",
        message: expect.stringContaining(id),
      }),
    );
  }
});

it("keeps both Han forts and the coastal buffer clear across 479–500", () => {
  const { features, issues } = build();
  expect(issues.filter((i) => i.level === "error")).toEqual([]);
  // Independent envelope over the old slivers from Asan Bay to Incheon.
  const coast: clipping.Polygon = [
    [
      [126.49, 37.05],
      [126.74, 36.93],
      [127.05, 36.93],
      [127.05, 37.44],
      [126.63, 37.57],
      [126.49, 37.57],
      [126.49, 37.05],
    ],
  ];
  const excluded: Point[] = [
    places.Q11282530,
    places.Q6899474,
    [127.1162, 37.53027],
    [127.12, 37.53],
  ];
  const retained: Point[] = [places.Q4673559, [127.86, 37.028]];
  for (let year = 479; year <= 500; year++) {
    const rows = mergeYear(base, features, year, input.properties.theory);
    expect(rows.map((f) => f.properties.id)).toEqual(ids);
    for (const row of rows) {
      expect(row.geometry.type).toBe("Polygon");
      const poly = row.geometry.coordinates as clipping.Polygon;
      expect(clipping.intersection(poly, coast)).toEqual([]);
      expect(
        clipping.intersection(
          poly,
          features[0].geometry!.coordinates as clipping.Polygon,
        ),
      ).toEqual([]);
      for (const site of excluded) expect(geoContains(row, site)).toBe(false);
    }
    for (const point of retained)
      expect(geoContains(rows[0], point)).toBe(true);
    expect(geoContains(rows[1], places.Q27288910)).toBe(true);
  }
});
