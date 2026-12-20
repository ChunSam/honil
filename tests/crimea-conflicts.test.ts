import { it, expect } from "vitest";
import { markDisplayCuts, applyDisplayCuts } from "../src/data/display-cuts";
import type { PolityFeature } from "../src/data/loader";
function feature(row: number, id: string, x: number): PolityFeature {
  return {
    type: "Feature",
    properties: { source: "cliopatria", id, row },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [x, 45],
          [x, 46],
          [x + 1, 46],
          [x + 1, 45],
          [x, 45],
        ],
      ],
    },
  } as PolityFeature;
}
it.each([
  [-350, 397],
  [-272, 574],
  [-271, 582],
  [-226, 647],
  [-225, 664],
  [-224, 664],
])("limits the approved Crimean cut to paired rows in %i", (year, row) => {
  const a = feature(406, "Q131802", 33),
    b = feature(row, row >= 582 && row <= 647 ? "Q828047" : "Q148837", 33.8);
  const rows = [a, b];
  expect(markDisplayCuts(rows, -351)).toBe(rows);
  const after = applyDisplayCuts(markDisplayCuts(rows, year));
  expect(after[0].geometry).not.toEqual(a.geometry);
  expect(after[1].geometry).toEqual(b.geometry);
  expect(markDisplayCuts(rows, -223)).toBe(rows);
  expect(
    markDisplayCuts(
      [a, { ...b, properties: { ...b.properties, row: 404 } }],
      year,
    )[0],
  ).toBe(a);
});
import { beforeSouth } from "../scripts/boundaries/before-south";
it("keeps the approved Crimean cut active when replaying pre-Chera fills", () => {
  const rows = [
    feature(406, "Q131802", 33),
    feature(521, "Q148837", 33.8),
    feature(509, "Q62943", 76),
    feature(515, "Q877155", 76.8),
    feature(518, "Q3532152", 76.3),
  ];
  const marked = markDisplayCuts(rows, -291);
  const replay = applyDisplayCuts(beforeSouth(marked));
  expect(replay[0].geometry).toEqual(applyDisplayCuts(marked)[0].geometry);
  expect(replay[2].geometry).toEqual(rows[2].geometry);
  expect(replay[4].geometry).toEqual(rows[4].geometry);
});
