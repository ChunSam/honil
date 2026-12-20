import { expect, it } from "vitest";
import {
  markDisplayCuts,
  applyDisplayCuts,
  displayCutNote,
} from "../src/data/display-cuts";
import type { PolityFeature } from "../src/data/loader";
function feature(row: number, id: string, x: number): PolityFeature {
  return {
    type: "Feature",
    properties: { row, id, source: "cliopatria" },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [x, 35],
          [x, 36],
          [x + 1, 36],
          [x + 1, 35],
          [x, 35],
        ],
      ],
    },
  } as PolityFeature;
}
it.each([
  [-1600, -1501, 51, "Q737695", 58, "Q192319"],
  [-1000, -901, 116, "Q41642", 115, "Q770281"],
  [-900, -801, 121, "Q41642", 115, "Q770281"],
] as const)(
  "limits the approved cut to the exact pair starting in %i",
  (start, end, r, id, t, keep) => {
    const rows = [feature(r, id, 36), feature(t, keep, 36.99)];
    for (const year of [start - 1, end + 1])
      expect(markDisplayCuts(rows, year)).toBe(rows);
    for (const year of [start, end]) {
      const result = applyDisplayCuts(markDisplayCuts(rows, year));
      expect(result[0].geometry).not.toEqual(rows[0].geometry);
      expect(result[1].geometry).toEqual(rows[1].geometry);
      expect(displayCutNote(result[0].properties)).toContain("불확실");
    }
  },
);
import { restoreWest } from "../src/globe/central-junctions";
it.each([137, 149])(
  "matches the shared Tabal contact only for Assyrian row %i",
  (row) => {
    const a = feature(row, "Q10914393", 34),
      b = feature(138, "Q727710", 34);
    if (a.geometry.type !== "Polygon" || b.geometry.type !== "Polygon")
      throw Error();
    const pts = [
      34.499668442106184, 34.52491501980711, 36.20396570893652,
      38.04538644944083,
    ].map((x) => [x, 35.0000001]);
    a.geometry.coordinates[0] = [[34, 35], ...pts, [39, 36], [34, 35]];
    b.geometry.coordinates[0] = [
      [34, 35],
      [39, 35],
      [39, 34],
      [34, 35],
    ];
    expect(restoreWest([a, b])[1]).not.toBe(b);
    a.properties.id = "other";
    expect(restoreWest([a, b])[1]).toBe(b);
  },
);
