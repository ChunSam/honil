import { readFileSync } from "node:fs";
import { geoContains, geoArea } from "d3-geo";
import { it, expect } from "vitest";
import { mergeYear } from "../src/data/merge";
import {
  islandVersions,
  markEasternIslands,
  fitRomanIslands,
  easternNotes,
} from "../src/data/roman-islands";
const overlays = JSON.parse(
  readFileSync("public/data/overlay/east-asia.geojson", "utf8"),
).features;
it("pins Goryeo supplements to the exact source and year, with no spill into 1000", () => {
  for (let y = 982; y <= 1009; y++) {
    const key =
      y >= 983 && y <= 993
        ? "goryeo-983"
        : y >= 996 && y <= 999
          ? "goryeo-996"
          : "";
    for (const preview of [true, false]) {
      const names = islandVersions(y, preview).filter(
        (n) =>
          n.startsWith("island:goryeo-98") ||
          n.startsWith("island:goryeo-996-"),
      );
      expect(names).toEqual(
        key
          ? ["geoje", "namhae", "jindo", "ganghwa"].map(
              (n) => "island:" + key + "-" + n,
            )
          : [],
      );
    }
  }
});
it("keeps the mainland unchanged and rejects a mismatched overlay", () => {
  for (const y of [983, 990, 993, 996, 999]) {
    const f = mergeYear([], overlays, y, new Set()).find(
      (r) => r.properties.id === "Q28208",
    )!;
    expect(f.geometry.type).toBe("Polygon");
    const bad = { ...f, properties: { ...f.properties, overlayId: "other" } };
    const rows = markEasternIslands([f, bad], y, true);
    expect(easternNotes(rows[1].properties)).toEqual([]);
    const result = fitRomanIslands(rows)[0].geometry;
    if (result.type !== "MultiPolygon")
      throw Error("Missing Goryeo island components");
    expect(result.coordinates[0]).toEqual(f.geometry.coordinates);
    expect(result.coordinates).toHaveLength(5);
    const targets: [number, number][] = [
      [128.62, 34.87],
      [127.95, 34.82],
      [126.24, 34.465],
      [126.455, 37.71],
    ];
    for (const [i, p] of result.coordinates.slice(1).entries()) {
      const shape = { type: "Polygon" as const, coordinates: p };
      expect(geoArea(shape)).toBeLessThan(0.001);
      expect(geoContains(shape, targets[i]), String(i)).toBe(true);
    }
  }
});
