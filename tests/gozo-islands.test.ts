import { it, expect } from "vitest";
import {
  beforeGozo,
  easternNotes,
  markEasternIslands,
} from "../src/data/roman-islands";
import type { PolityFeature } from "../src/data/loader";
it("adds Gozo as an independent part only for dated source rows", () => {
  for (const [year, id, row, active] of [
    [-218, "Q2429397", 689, false],
    [-216, "Q17167", 689, true],
    [-31, "Q2277", 1033, true],
    [-27, "Q2277", 1044, true],
    [-1, "Q2277", 1057, true],
    [1, "Q2277", 1057, false],
  ] as const) {
    const f = {
      properties: { id, row, source: "cliopatria" },
    } as PolityFeature;
    const g = markEasternIslands([f], year, true);
    const h = beforeGozo(g);
    expect(easternNotes(g[0].properties).some((r) => r.index === 3281)).toBe(
      active,
    );
    expect(easternNotes(h[0].properties)).toEqual(
      easternNotes(g[0].properties).filter((r) => r.index !== 3281),
    );
    expect(easternNotes(f.properties)).toEqual([]);
  }
});

import { geoArea, geoContains } from "d3-geo";
import { fitRomanIslands } from "../src/data/roman-islands";
import { toPolities } from "../src/data/loader";
import { readFileSync } from "node:fs";
it("keeps the small spherical cap pickable without inverting the world", () => {
  const source = toPolities(
    JSON.parse(readFileSync("public/data/base/-31.topojson", "utf8")),
  );
  const rows = markEasternIslands(source, -31, true);
  const owner = rows.find((f) =>
    easternNotes(f.properties).some((r) => r.index === 3281),
  )!;
  expect(owner).toBeDefined();
  const g = fitRomanIslands([owner])[0].geometry;
  if (g.type !== "MultiPolygon") throw Error();
  const gozo = { type: "Polygon" as const, coordinates: g.coordinates.at(-1)! };
  expect(geoArea(gozo)).toBeLessThan(0.001);
  expect(geoContains(gozo, [14.25, 36.045])).toBe(true);
  expect(geoContains(gozo, [0, 0])).toBe(false);
});
