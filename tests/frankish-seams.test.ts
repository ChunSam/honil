import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { mergeYear } from "../src/data/merge";
import { toPolities } from "../src/data/loader";
import { exteriorBorders } from "../src/globe/borders";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import type { Position } from "geojson";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
const atlas = read("coast.json");
const edgeKeys = (points: Position[]) =>
  points.slice(1).map((p, i) => [p.join(), points[i].join()].sort().join("|"));

it.each([710, 718])(
  "hides Frankish internal segments and preserves every exterior in %i",
  (year) => {
    const rows = shoreFit(
      displayBorders(
        mergeYear(toPolities(read(year + ".topojson")), [], year, new Set()),
      ),
      (x, y) => isLand(atlas, x, y),
    ).filter((f) => f.properties.id === "Q146246");
    expect(rows).toHaveLength(2);
    const paths = exteriorBorders(rows);
    const keys = rows.map(({ geometry: g }) =>
      (g.type === "Polygon" ? g.coordinates : g.coordinates.flat()).flatMap(
        edgeKeys,
      ),
    );
    const shared = keys[0].filter((k) => keys[1].includes(k));
    expect(shared).toHaveLength(8);
    for (const [i, f] of rows.entries()) {
      expect(paths.has(f)).toBe(true);
      expect(
        paths
          .get(f)!
          .flatMap(({ points }) => edgeKeys(points))
          .sort(),
      ).toEqual(keys[i].filter((k) => !shared.includes(k)).sort());
    }
  },
);
