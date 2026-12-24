import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  markEasternIslands,
  fitRomanIslands,
  beforeEastern,
  easternNotes,
} from "../src/data/roman-islands";
import clip, { type MultiPolygon } from "polygon-clipping";
const keys = [878, 1787, 3280];
it.each([1, 43, 260, 394, 395, 439, 490])(
  "keeps the Tunisian islands separate and respects the review period in %i",
  (year) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const preview = markEasternIslands(rows, year, true);
    const notes = (a: typeof rows) =>
      a.flatMap((r) =>
        easternNotes(r.properties).filter((n) => keys.includes(n.index)),
      );
    const rules = notes(preview);
    expect(rules.map((r) => r.index)).toEqual(year < 395 ? keys : []);
    expect(notes(markEasternIslands(rows, year))).toEqual(
      rules.filter((r) => r.reviewed),
    );
    const baseline = beforeEastern(preview, keys);
    expect(notes(baseline)).toEqual([]);
    if (year > 394) return;
    const i = preview.findIndex((f) => f.properties.id === "Q2277");
    const parts = fitRomanIslands(preview)[i].geometry
      .coordinates as MultiPolygon;
    const original = fitRomanIslands(baseline)[i].geometry.coordinates;
    expect(parts.slice(0, -3)).toEqual(original);
    expect(parts.slice(-3)).toEqual(rules.map((r) => [r.ring]));
    expect(clip.intersection(parts.at(-1)!, parts.at(-2)!)).toEqual([]);
  },
);
