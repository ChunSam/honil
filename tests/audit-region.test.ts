import { expect, it } from "vitest";
import { intersectsRegion } from "../scripts/audit-region";
import { bboxPolygon } from "@turf/bbox-polygon";

it("includes crossing edges, containment and boundary contact", () => {
  for (const bounds of [
    [-1, 1, 3, 1.5],
    [-1, -1, 3, 3],
    [2, 2, 3, 3],
  ] as const) {
    expect(
      intersectsRegion(bboxPolygon([...bounds]).geometry, [0, 0, 2, 2]),
    ).toBe(true);
  }
});
it("respects holes and separate multipolygon parts", () => {
  const outer = bboxPolygon([-2, -2, 4, 4]).geometry.coordinates;
  const hole = bboxPolygon([-1, -1, 3, 3]).geometry.coordinates;
  const parts = [
    [...outer, ...hole],
    bboxPolygon([5, 5, 6, 6]).geometry.coordinates,
  ];
  expect(
    intersectsRegion(
      { type: "MultiPolygon", coordinates: parts },
      [0, 0, 2, 2],
    ),
  ).toBe(false);
  expect(
    intersectsRegion(
      { type: "MultiPolygon", coordinates: parts },
      [5, 5, 7, 7],
    ),
  ).toBe(true);
});
