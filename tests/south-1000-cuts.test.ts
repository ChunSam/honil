import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { applyDisplayCuts, markDisplayCuts } from "../src/data/display-cuts";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area } from "../scripts/remaining/measure";
import drafts from "../docs/review/boundaries/south-1000-draft.json";
it.each(drafts.map((r) => [r.start, r.rows[0], r.retainRow[0]]))(
  "protects component union in %i on row %i with %i",
  (year, i, j) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    ).filter((r) => [i, j].includes(r.properties.row!));
    expect(rows).toHaveLength(2);
    const parts = (r: typeof rows) =>
      r.map(
        ({ geometry: g }) =>
          (g.type === "Polygon"
            ? [g.coordinates]
            : g.coordinates) as MultiPolygon,
      );
    const [a, b] = parts(rows);
    const [x, y] = parts(applyDisplayCuts(markDisplayCuts(rows, year)));
    expect(clip.intersection(a, b).length).toBeGreaterThan(0);
    expect(clip.intersection(x, y)).toEqual([]);
    expect(area(clip.xor(clip.union(a, b), clip.union(x, y)))).toBeLessThan(
      0.005,
    );
    expect(x.length).toBeGreaterThanOrEqual(a.length);
    expect(y.length).toBeGreaterThanOrEqual(b.length);
  },
);
