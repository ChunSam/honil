import { expect, it } from "vitest";
import places from "../data-src/places-ko.json";
import type { PolityFeature } from "../src/data/loader";
import { ownerAt } from "../src/globe/places";

const square = (id: string, [x, y]: number[], r: number) => {
  const ring = [
    [x - r, y - r],
    [x - r, y + r],
    [x + r, y + r],
    [x + r, y - r],
    [x - r, y - r],
  ];
  return {
    type: "Feature",
    geometry: { type: "MultiPolygon", coordinates: [[ring]] },
    properties: { id },
  } as unknown as PolityFeature;
};
it("finds the polity that paints a place, or none", () => {
  const { inside } = places[0];
  const rows = [square("far", [0, 0], 1), square("korea", inside, 0.001)];
  expect(ownerAt(rows, inside)?.properties.id).toBe("korea");
  expect(ownerAt(rows.slice(0, 1), inside)).toBeUndefined();
});
