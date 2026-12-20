import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  applyDisplayCuts,
  markDisplayCuts,
  displayCutNote,
} from "../src/data/display-cuts";
import { toPolities } from "../src/data/loader";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area } from "../scripts/remaining/measure";
it.each([
  [1003, 3953, 3942],
  [1015, 4025, 4011, 4013, 4020, 4038],
  [1294, 5721, 5729, 5759, 5763, 5766, 5786],
  [1375, 6297, 6306, 6042, 6216, 6219, 6241, 6337],
  [1482, 7236, 7048, 7225],
])(
  "preserves shared edges and local polities in %i",
  (year, trim, ...others) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const display = applyDisplayCuts(markDisplayCuts(rows, year, true));
    const feature = (fs: typeof rows, r: number) =>
      fs.find((f) => f.properties.row === r)!;
    const shape = (fs: typeof rows, r: number) => {
      const g = feature(fs, r).geometry;
      return (
        g.type === "Polygon" ? [g.coordinates] : g.coordinates
      ) as MultiPolygon;
    };
    const a = shape(rows, trim),
      b = shape(display, trim);
    expect(b.length).toBeGreaterThanOrEqual(a.length);
    for (const id of others) {
      const q = shape(display, id);
      expect(q).toEqual(shape(rows, id));
      expect(area(clip.intersection(b, q))).toBe(0);
      if (year !== 1003)
        expect(displayCutNote(feature(display, id).properties)).toBeTruthy();
    }
    if (year === 1003) expect(b.flat(2).length - a.flat(2).length).toBe(9);
    else
      expect(
        area(
          clip.xor(
            clip.union(a, ...others.map((id) => shape(rows, id))),
            clip.union(b, ...others.map((id) => shape(display, id))),
          ),
        ),
      ).toBeLessThan(0.001);
  },
);
