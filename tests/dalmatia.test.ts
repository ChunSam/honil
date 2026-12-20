import { it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { geoContains, geoArea } from "d3-geo";
import { assemble, type Point } from "../scripts/overlay/assemble";
import { runtimeOverlays, activeOverlays } from "../src/data/merge";
const file = "data-raw/naturalearth/coastline/ne_10m_coastline.geojson";
const cases: [string, number, number][] = [
  ["brac", 16.59, 43.33],
  ["hvar", 16.59, 43.16],
  ["vis", 16.13, 43.048],
  ["solta", 16.29, 43.378],
  ["korcula", 16.825, 42.93],
  ["lastovo", 16.88, 42.76],
];
it.skipIf(!existsSync(file))(
  "matches the six Dalmatian witnesses to separate contours and respects approval status and dates",
  () => {
    const coasts = JSON.parse(readFileSync(file, "utf8")).features.flatMap(
      ({
        geometry: g,
      }: {
        geometry: { type: string; coordinates: Point[][] | Point[] };
      }) => (g.type === "LineString" ? [g.coordinates] : g.coordinates),
    ) as Point[][];
    const rows = cases.map(([slug], i) => {
      const item = JSON.parse(
        readFileSync("data-src/overlay/austria-1815-" + slug + ".json", "utf8"),
      );
      const p = item.properties;
      expect(p.wikidata).toBe("Q131964");
      expect(p.reviewed).toBe(true);
      expect(p.confidence).toBe(2);
      expect(p.replaces).toEqual([]);
      expect(
        p.sources.some((s: { url: string }) => s.url === p.anchors[0].source),
      ).toBe(true);
      const { ring } = assemble(p.anchors, {}, { coasts, rivers: [] });
      if (geoArea({ type: "Polygon", coordinates: [ring] }) > 2 * Math.PI)
        ring.reverse();
      for (const [j, [, x, y]] of cases.entries())
        expect(
          geoContains({ type: "Polygon", coordinates: [ring] }, [x, y]),
          slug + " " + j,
        ).toBe(i === j);
      return item;
    });
    expect(runtimeOverlays(rows, false)).toEqual(rows);
    expect(runtimeOverlays(rows, true)).toHaveLength(6);
    for (const y of [1814, 1815, 1818, 1819, 1820])
      expect(activeOverlays(rows, y, null)).toHaveLength(
        y >= 1815 && y <= 1819 ? 6 : 0,
      );
  },
);

import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { displayBorders } from "../src/globe/border-display";
it.skipIf(!existsSync("public/data/base/1815.topojson"))(
  "leaves every other polity's displayed border intact after adding the six islands",
  () => {
    const read = (path: string) =>
      JSON.parse(readFileSync("public/data/" + path, "utf8"));
    const base = toPolities(read("base/1815.topojson"));
    const current = read("overlay/east-asia.geojson").features;
    const render = (rows: typeof current) =>
      displayBorders(mergeYear(base, rows, 1818, new Set())).filter(
        (f) => f.properties.id !== "Q131964",
      );
    const previous = render(
      current.filter(
        (f: { properties: { id: string } }) =>
          !f.properties.id.startsWith("austria-1815-"),
      ),
    );
    const updated = render(current);
    expect(updated.length).toBe(previous.length);
    expect(
      updated
        .filter(
          (f, i) =>
            JSON.stringify(f.geometry) !== JSON.stringify(previous[i].geometry),
        )
        .map((f) => f.properties.name),
    ).toEqual([]);
  },
);
