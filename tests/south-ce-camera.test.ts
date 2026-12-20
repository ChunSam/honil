import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { easternNotes } from "../src/data/roman-islands";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import { beforeSouthCE } from "../scripts/boundaries/south-ce-camera";
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/base/" + file, "utf8"));
const atlas = read("coast.json");
it.each([1, 347, 476, 490])("isolates South Asian repairs in %i", (year) => {
  const rows = mergeYear(
    toPolities(read(year + ".topojson")),
    [],
    year,
    new Set(),
  );
  const old = beforeSouthCE(rows);
  const show = (r: typeof rows) =>
    shoreFit(displayBorders(r), (x, y) => isLand(atlas, x, y));
  const now = show(rows),
    baseline = show(old);
  expect(show(rows)).toEqual(now);
  expect(old).toEqual(rows);
  expect(old.flatMap((f) => easternNotes(f.properties))).toEqual(
    rows
      .flatMap((f) => easternNotes(f.properties))
      .filter((r) => r.index !== 3890),
  );
  const changed = now.flatMap((f, i) =>
    JSON.stringify(f.geometry) === JSON.stringify(baseline[i].geometry)
      ? []
      : [f.properties.row],
  );
  expect(changed).toContain(year === 1 ? 519 : year === 347 ? 1143 : 1642);
  expect(changed).not.toContain(1404);
  expect(changed).not.toContain(1782);
  if (year === 1) expect(changed).toEqual(expect.arrayContaining([518, 663]));
  if (year === 490)
    expect(changed).toEqual(expect.arrayContaining([1800, 1813]));
});

import { materialKey } from "../src/globe/reuse";
import { selectionInEpoch } from "../src/panel/selection";

it("keeps Eastern and Western Kushan highlights separate across both epochs", () => {
  const parts = (y: number) =>
    toPolities(read(y + ".topojson"))
      .map((f) => f.properties)
      .filter((p) => p.id === "Q25979");
  const first = parts(238),
    second = parts(247);
  expect(first.map((p) => p.row)).toEqual([1279, 1284]);
  expect(new Set(first.map(materialKey)).size).toEqual(2);
  for (const p of first) {
    const next = selectionInEpoch(p, second)!.row;
    expect(next.row).toBe(p.row);
    expect(materialKey(next)).toEqual(materialKey(p));
  }
});
