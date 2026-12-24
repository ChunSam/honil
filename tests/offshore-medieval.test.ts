import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("keeps island additions inside complete source periods", () => {
  for (let y = 500; y <= 999; y++) {
    for (const preview of [false, true]) {
      const expected: string[] = [];
      if (y >= 710) expected.push("shodoshima", "yakushima", "tanegashima");
      if (y >= 748) expected.push("kamishima", "shimoshima");
      if (y >= 806) expected.push("hirado");
      const ids = islandVersions(y, preview).filter((k) =>
        /-(shodoshima|yakushima|tanegashima|kamishima|shimoshima|hirado)$/.test(
          k,
        ),
      );
      expect(ids).toEqual(
        expected.map(
          (n, i) =>
            "island:" +
            (y <= 792
              ? "nara-" + (i < 3 ? 710 : 748)
              : "heian-" + (i < 5 ? 793 : 806)) +
            "-" +
            n,
        ),
      );
    }
  }
});
import { geoArea, geoContains } from "d3-geo";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { fitRomanIslands, markEasternIslands } from "../src/data/roman-islands";
it("keeps prior islands and makes all six later components separately selectable", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/814.topojson", "utf8")),
  );
  const f = fitRomanIslands(markEasternIslands(rows, 814, true)).find(
    (f) => f.properties.id === "Q193292",
  )!;
  if (f.geometry.type !== "MultiPolygon") throw Error();
  const targets: [number, number][] = [
    [134.3, 34.49],
    [130.52, 30.34],
    [131, 30.57],
    [130.35, 32.45],
    [130.1, 32.38],
    [129.47, 33.29],
  ];
  expect(f.geometry.coordinates.length).toBe(13);
  for (const [i, coordinates] of f.geometry.coordinates.slice(7).entries()) {
    const island = { type: "Polygon" as const, coordinates };
    expect(geoArea(island)).toBeLessThan(0.001);
    expect(geoContains(island, targets[i]), String(i)).toBe(true);
  }
});
