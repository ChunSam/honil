import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader.ts";
import { mergeYear } from "../src/data/merge.ts";
import { divideRyukyu } from "../src/data/ryukyu.ts";
import {
  fitRomanIslands,
  markOuterIslands,
  islandVersions,
} from "../src/data/roman-islands.ts";
import data from "../data-src/outer-1500-islands.json";
it("keeps Kakeroma separate from Amami in both early shogunate rows", () => {
  for (const y of [1600, 1602]) {
    const rows = mergeYear(
      toPolities(
        JSON.parse(readFileSync("public/data/base/" + y + ".topojson", "utf8")),
      ),
      [],
      y,
      new Set(),
    );
    const selected = markOuterIslands(divideRyukyu(rows, y), y, true);
    const after = fitRomanIslands(selected).at(-1)!;
    expect(after.properties.id).toBe("Q28025");
    expect(after.geometry.coordinates).toHaveLength(5);
    expect(after.geometry.coordinates.at(-1)).toEqual([data.masks["3379"]]);
  }
});
it("keeps each additional island unique at each date", () => {
  for (let y = 1499; y <= 1800; y++) {
    const active = data.rules.filter((r) => r.start <= y && r.end >= y);
    expect(new Set(active.map((r) => r.index)).size).toBe(active.length);
    expect(
      islandVersions(y, true)
        .filter((k) => k.startsWith("island:outer-east-"))
        .sort(),
    ).toEqual(active.map((r) => "island:" + r.id).sort());
  }
});
