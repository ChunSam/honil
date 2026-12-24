import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type Polygon } from "polygon-clipping";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
const atlas = read("coast.json");
it.each([
  [523, 1857, 32, 1857, 33],
  [886, 3273, 14, 3288, 1],
  [800, 2770, 0, 2862, 0],
  [793, 2770, 0, 2838, 0],
])(
  "removes duplicate area in %i while preserving all non-omitted components",
  (year, s, j, t, k) => {
    const base = toPolities(read(year + ".topojson"));
    const rows = shoreFit(
      displayBorders(markDisplayCuts(base, year, true)),
      (x, y) => isLand(atlas, x, y),
    );
    const parts = (list: typeof base, row: number) => {
      const g = list.find((f) => f.properties.row === row)!.geometry;
      return (
        g.type === "Polygon" ? [g.coordinates] : g.coordinates
      ) as Polygon[];
    };
    for (const r of [s, t])
      if (r === 3288) {
        expect(parts(base, r)).toHaveLength(7);
        expect(parts(rows, r)).toHaveLength(4);
        expect(
          parts(base, r)
            .slice(4)
            .every((p) => p[0].every(([x, y]) => x < -14 && y > 64)),
        ).toBe(true);
      } else expect(parts(rows, r)).toHaveLength(parts(base, r).length);
    expect(clip.intersection(parts(rows, s)[j], parts(rows, t)[k])).toEqual([]);
  },
);
