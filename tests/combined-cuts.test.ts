import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon } from "polygon-clipping";
import { mergeYear } from "../src/data/merge";
import { toPolities } from "../src/data/loader";
import { displayCutNote } from "../src/data/display-cuts";
import { beforeEastern, easternNotes } from "../src/data/roman-islands";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import { displayBorders } from "../src/globe/border-display";
const get = (name: string) =>
  JSON.parse(readFileSync("public/data/base/" + name, "utf8"));
const atlas = get("coast.json");
it.each([1402, 1406, 1407, 1409, 1414])(
  "keeps the Argos cut with and without Crete in %i",
  (year) => {
    const base = toPolities(get((year < 1407 ? 1402 : 1407) + ".topojson"));
    const rows = mergeYear(base, [], year, new Set());
    for (const mode of [rows, beforeEastern(rows, [3911])]) {
      const result = shoreFit(displayBorders(mode), (x, y) =>
        isLand(atlas, x, y),
      );
      const venice = result.find((x) => x.properties.id === "Q4948")!;
      const byzantium = result.find((x) => x.properties.id === "Q12544")!;
      expect(
        easternNotes(venice.properties).some((r) => r.index === 3911),
      ).toBe(mode === rows);
      expect(
        clip.intersection(
          venice.geometry.coordinates as MultiPolygon,
          byzantium.geometry.coordinates as MultiPolygon,
        ),
      ).toEqual([]);
      expect(displayCutNote(venice.properties)).toContain("베네치아");
    }
    expect(
      displayCutNote(base.find((x) => x.properties.id === "Q4948")!.properties),
    ).toBeUndefined();
  },
);
