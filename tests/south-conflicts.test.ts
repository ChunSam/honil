import { it, expect } from "vitest";
import { applyDisplayCuts, markDisplayCuts } from "../src/data/display-cuts";
import type { PolityFeature } from "../src/data/loader";
import { overlapArea } from "../scripts/boundaries/islands";
import type { Polygon } from "polygon-clipping";
function feature(row: number, id: string, x: number): PolityFeature {
  return {
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [x, 10],
          [x, 11],
          [x + 1, 11],
          [x + 1, 10],
          [x, 10],
        ],
      ],
    },
    properties: { row, id, source: "cliopatria" },
  } as PolityFeature;
}
it("isolates previews and leaves both source claims intact", () => {
  const rows = [feature(509, "Q62943", 76), feature(515, "Q877155", 76.999)];
  const snapshot = JSON.stringify(rows);
  for (const year of [-292, -225, 1])
    expect(markDisplayCuts(rows, year, true)).toBe(rows);
  const after = applyDisplayCuts(markDisplayCuts(rows, -291, true));
  expect(
    overlapArea(
      ...(after.map((x) => x.geometry.coordinates as Polygon) as [
        Polygon,
        Polygon,
      ]),
    ),
  ).toBe(0);
  expect(JSON.stringify(rows)).toBe(snapshot);
  expect(after[1].geometry).toBe(rows[1].geometry);
  expect(markDisplayCuts([rows[0]], -291, true)[0]).toBe(rows[0]);
});
it("never chooses priority by name alone", () => {
  const rows = [feature(509, "Q62943", 76), feature(516, "Q877155", 76.999)];
  expect(markDisplayCuts(rows, -291, true)).toBe(rows);
});
import { insertJunctions } from "../src/data/display-cuts";
it("inserts only the listed interior points in traversal order", () => {
  const points = [
    [1.6, 1.0000004],
    [1.1, 1.0000001],
  ];
  const ring = [
    [1, 1],
    [2, 1],
    [2, 2],
    [1, 1],
  ];
  expect(insertJunctions(ring, points)).toEqual([
    ring[0],
    points[1],
    points[0],
    ...ring.slice(1),
  ]);
  expect(
    insertJunctions(ring, [
      [1.1, 1.0001],
      [1, 1],
    ]),
  ).toEqual(ring);
});
import { displayCutNote } from "../src/data/display-cuts";
it("discloses source ambiguity on both sides and clears the note outside approved dates", () => {
  const rows = [feature(509, "Q62943", 76), feature(515, "Q877155", 76.999)];
  const active = markDisplayCuts(rows, -291);
  for (const f of active)
    expect(displayCutNote(f.properties)).toContain("불확실");
  for (const f of rows) expect(displayCutNote(f.properties)).toBeUndefined();
});
