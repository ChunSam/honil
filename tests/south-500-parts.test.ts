import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { applyDisplayCuts, markDisplayCuts } from "../src/data/display-cuts";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area } from "../scripts/remaining/measure";
it.each([
  [534, 1806, 1876],
  [546, 1686, 1949],
  [602, 2095, 2104],
  [623, 1978, 2162],
  [732, 2583, 2589],
  [980, 3725, 3836],
  [980, 3817, 3844],
  [980, 3824, 3836],
  [990, 3836, 3910],
])("protects component union in %i on row %i with %i", (year, i, j) => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/" + year + ".topojson", "utf8")),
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
});
import { displayCutNote } from "../src/data/display-cuts";
it("keeps both explanations on shared participants in 980", () => {
  const rows = markDisplayCuts(
    toPolities(
      JSON.parse(readFileSync("public/data/base/980.topojson", "utf8")),
    ),
    980,
    false,
  );
  for (const n of [3817, 3836])
    expect(
      displayCutNote(
        rows.find((f) => f.properties.row === n)!.properties,
      )?.match(/불확실/g),
    ).toHaveLength(2);
});
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
it("keeps distant fitted edges in 732", () => {
  const read = (name: string) =>
    JSON.parse(readFileSync("public/data/base/" + name, "utf8"));
  const base = toPolities(read("732.topojson")),
    atlas = read("coast.json");
  const mask = (rows: typeof base) => {
    const shapes = shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y))
      .filter((f) => [2583, 2589].includes(f.properties.row!))
      .map((f) => f.geometry.coordinates as clip.Polygon);
    return clip.union(shapes[0], shapes[1]);
  };
  // Unequal subdivisions of a straight line bias the spherical estimator.
  const diff = clip.xor(mask(base), mask(markDisplayCuts(base, 732)));
  for (const ring of diff.flat()) {
    const [u, w] = ring[0];
    for (let i = 2; i < ring.length; i++) {
      const [m, n] = ring[i - 1],
        [p, q] = ring[i];
      expect(Math.abs((m - u) * (q - w) - (p - u) * (n - w))).toBeLessThan(
        1e-12,
      );
    }
  }
});
