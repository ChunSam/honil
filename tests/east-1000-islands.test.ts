import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  islandVersions,
  easternNotes,
  markEasternIslands,
  fitRomanIslands,
} from "../src/data/roman-islands";
import { mergeYear } from "../src/data/merge";
import { toPolities } from "../src/data/loader";
import data from "../data-src/later-asian-islands.json";
const overlays = JSON.parse(
  readFileSync("public/data/overlay/east-asia.geojson", "utf8"),
).features;
const get = (y: number) =>
  mergeYear(
    toPolities(
      JSON.parse(readFileSync("public/data/base/" + y + ".topojson", "utf8")),
    ),
    overlays,
    y,
    new Set(),
  );
it("gates later masks by date, release flag and physical island", () => {
  expect(data.rules.length).toBeGreaterThan(23);
  for (let y = 999; y <= 1500; y++) {
    const active = data.rules.filter((r) => r.start <= y && y <= r.end);
    expect(new Set(active.map((r) => r.index)).size).toBe(active.length);
    if (y === 999 || y === 1500) expect(active).toHaveLength(0);
    for (const preview of [true, false])
      expect(
        islandVersions(y, preview).filter((n) => n.startsWith("island:later-")),
      ).toEqual(
        active
          .filter((r) => preview || r.reviewed)
          .map((r) => "island:" + r.id),
      );
  }
});
it("continues the exact Goryeo four and the twelve absent Heian islands", () => {
  const rows = get(1000),
    preview = markEasternIslands(rows, 1000, true);
  expect(
    preview.flatMap((f) =>
      easternNotes(f.properties).filter((r) => r.id.startsWith("later-")),
    ),
  ).toHaveLength(23);
  const g = preview.find((f) => f.properties.id === "Q28208")!;
  expect(easternNotes(g.properties).map((r) => r.index)).toEqual([
    3386, 1065, 1061, 1067,
  ]);
  expect(fitRomanIslands([g])[0].geometry.coordinates).toHaveLength(5);
  const bad = { ...g, properties: { ...g.properties, overlayId: "other" } };
  expect(
    easternNotes(markEasternIslands([bad], 1000, true)[0].properties),
  ).toEqual([]);
  expect(
    preview
      .flatMap((f) =>
        easternNotes(f.properties).filter((r) => r.id.startsWith("later-")),
      )
      .filter((r) => r.owner === "Q193292"),
  ).toHaveLength(15);
});
it.each([
  [1385, 1392],
  [1395, 1395],
  [1402, 1402],
  [1407, 1407],
  [1440, 1449],
  [1450, 1450],
  [1453, 1453],
])(
  "renders Ming islands before and after optional overlays for %i at %i",
  (file, year) => {
    const base = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + file + ".topojson", "utf8"),
      ),
    );
    for (const extra of [[], overlays]) {
      const merged = markEasternIslands(
        mergeYear(base, extra, year, new Set()),
        year,
        true,
      );
      const f = merged.find((f) => f.properties.id === "Q9903")!;
      expect(
        easternNotes(f.properties)
          .map((r) => r.index)
          .sort((a, b) => a - b),
      ).toEqual([1050, 1371, 1438, 3891]);
      expect(() => fitRomanIslands([f])).not.toThrow();
    }
  },
);
import { borderPaths } from "../src/globe/borders";
it("removes inherited Ming strokes through the island without drawing the Joseon cut twice", () => {
  const rows = markEasternIslands(get(1395), 1395, true);
  const f = rows.find((r) => r.properties.id === "Q9903")!;
  expect(f.properties.baseSegments).toBeDefined();
  const shown = fitRomanIslands([f])[0];
  const rings =
    shown.geometry.type === "Polygon"
      ? shown.geometry.coordinates
      : shown.geometry.coordinates.flat();
  const edges = (lines: number[][][]) =>
    new Set(
      lines.flatMap((line) =>
        line
          .slice(1)
          .map((b, i) => [line[i].join(), b.join()].sort().join("|")),
      ),
    );
  const exterior = edges(rings),
    actual = edges(borderPaths(shown).map((r) => r.points));
  const original =
    f.geometry.type === "Polygon"
      ? f.geometry.coordinates
      : f.geometry.coordinates.flat();
  const inherited = edges(f.properties.baseSegments!);
  const masked = [...edges(original)].filter(
    (k) => exterior.has(k) && !inherited.has(k),
  );
  expect(masked.length).toBeGreaterThan(0);
  expect(masked.some((k) => actual.has(k))).toBe(false);
  expect([...actual].filter((k) => !exterior.has(k))).toEqual([]);
  expect([...exterior].filter((k) => !actual.has(k))).toHaveLength(
    masked.length,
  );
});
