import { readFileSync, existsSync } from "node:fs";
import { it, expect } from "vitest";
import { activeOverlays, runtimeOverlays } from "../src/data/merge";
import { assemble, type Point } from "../scripts/overlay/assemble";
import { geoContains, geoArea } from "d3-geo";
const file = "data-raw/naturalearth/coastline/ne_10m_coastline.geojson";
it("limits the two Zhoushan approved coastlines to existing Qin and Han ownership", () => {
  const rows = ["qin-212", "han-202"].map((s) =>
    JSON.parse(
      readFileSync("data-src/overlay/" + s + "-bce-zhoushan.json", "utf8"),
    ),
  );
  expect(runtimeOverlays(rows, false)).toHaveLength(2);
  for (let y = -222; y <= 1; y++) {
    const expected =
      y >= -212 && y <= -207
        ? ["Q7183"]
        : y >= -202 && y <= -1
          ? ["Q7209"]
          : [];
    expect(
      activeOverlays(rows, y, null).map((r) => r.properties.wikidata),
    ).toEqual(expected);
  }
  for (const { properties: p } of rows) {
    expect(p.confidence).toBe(2);
    expect(p.replaces).toEqual([]);
    if (!existsSync(file)) continue;
    const coasts = JSON.parse(readFileSync(file, "utf8")).features.flatMap(
      ({
        geometry: g,
      }: {
        geometry: { type: string; coordinates: Point[][] | Point[] };
      }) => (g.type === "LineString" ? [g.coordinates] : g.coordinates),
    );
    const { ring } = assemble(p.anchors, {}, { coasts, rivers: [] });
    const poly = { type: "Polygon" as const, coordinates: [ring] };
    if (geoArea(poly) > Math.PI * 2) ring.reverse();
    expect(ring).toHaveLength(66);
    expect(geoContains(poly, [122.1, 30.04])).toBe(true);
    expect(geoContains(poly, [122.38, 30.04])).toBe(false);
  }
});
