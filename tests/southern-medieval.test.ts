import { it, expect } from "vitest";
import {
  islandVersions,
  fitRomanIslands,
  markEasternIslands,
} from "../src/data/roman-islands";
import { toPolities } from "../src/data/loader";
import { readFileSync } from "node:fs";

it("limits southern island corrections to complete periods", () => {
  for (let y = 500; y <= 999; y++) {
    const common = [
      [500, 500],
      [510, 545],
      [561, 586],
      [592, 616],
      [626, 899],
      [980, 999],
    ].some(([a, b]) => a <= y && y <= b);
    for (const [name, extra] of [
      ["lantau", y >= 922 && y <= 969],
      ["dongshan", y >= 911 && y <= 935],
    ] as const) {
      for (const preview of [false, true])
        expect(
          islandVersions(y, preview).filter((k) => k.endsWith("-" + name)),
        ).toHaveLength(Number(common || extra));
    }
  }
});
it("locates the Tang mainland for two islands after component reordering", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/674.topojson", "utf8")),
  );
  const f = markEasternIslands(rows, 676, true).find(
    (f) => f.properties.id === "Q9683",
  )!;
  if (f.geometry.type !== "MultiPolygon") throw Error();
  const parts = f.geometry.coordinates;
  const expected = fitRomanIslands([f])[0].geometry.coordinates;
  const shifted = {
    ...f,
    geometry: { ...f.geometry, coordinates: [...parts.slice(1), parts[0]] },
  };
  expect(fitRomanIslands([shifted])[0].geometry.coordinates).toEqual([
    ...expected.slice(1),
    expected[0],
  ]);
});
