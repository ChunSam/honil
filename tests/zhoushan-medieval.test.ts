import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("keeps Zhoushan proposals inside complete source intervals", () => {
  const ranges = [
    [500, 500],
    [510, 545],
    [561, 586],
    [592, 616],
    [626, 899],
    [911, 969],
    [980, 999],
  ];
  for (let y = 500; y <= 999; y++) {
    const marks = islandVersions(y, true).filter((k) =>
      k.endsWith("-zhoushan"),
    );
    expect(marks.length).toBe(
      Number(ranges.some(([a, b]) => a <= y && y <= b)),
    );
  }
});
import { markEasternIslands, easternNotes } from "../src/data/roman-islands";
import { toPolities } from "../src/data/loader";
import { readFileSync } from "node:fs";
it("keeps approved Zhoushan visible with and without drafts", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/500.topojson", "utf8")),
  );
  const notes = (preview: boolean) =>
    markEasternIslands(rows, 500, preview).flatMap((f) =>
      easternNotes(f.properties).map((r) => r.id),
    );
  expect(notes(true).filter((id) => id.endsWith("-zhoushan"))).toEqual([
    "qi-500-zhoushan",
  ]);
  expect(notes(false).filter((id) => id.endsWith("-zhoushan"))).toEqual([
    "qi-500-zhoushan",
  ]);
});
import { fitRomanIslands } from "../src/data/roman-islands";
it("locates the same Tang island after component reordering", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/674.topojson", "utf8")),
  );
  const f = markEasternIslands(rows, 676).find(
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
