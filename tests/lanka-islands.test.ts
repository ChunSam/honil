import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markEasternIslands, easternNotes } from "../src/data/roman-islands";

it("limits approved Lanka repairs to matching Anuradhapura rows and dates", () => {
  for (const [row, start, end] of [
    [519, 1, 77],
    [1143, 78, 438],
    [1642, 439, 499],
    [1642, 500, 616],
    [2146, 617, 989],
  ]) {
    const base = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + start + ".topojson", "utf8"),
      ),
    ).find((f) => f.properties.id === "Q5724")!;
    expect(base.properties.row).toBe(row);
    const ids = (y: number, preview = true, id = "Q5724") =>
      markEasternIslands(
        [{ ...base, properties: { ...base.properties, id, row } }],
        y,
        preview,
      ).flatMap((f) => easternNotes(f.properties).map((r) => r.id));
    expect(ids(start)).toEqual(["anuradhapura-" + start + "-lanka"]);
    expect(ids(end)).toEqual(ids(start));
    expect(ids(start, false)).toEqual(ids(start));
    expect(ids(start, true, "other")).toEqual([]);
    expect(ids(start - 1)).toEqual(
      start === 500 ? ["anuradhapura-439-lanka"] : [],
    );
    expect(ids(end + 1)).toEqual(end === 499 ? ["anuradhapura-500-lanka"] : []);
  }
});

it.each([
  [1072, 1110],
  [1169, 1176],
])(
  "keeps Polonnaruwa nominal limits within whole source states %i–%i",
  (start, end) => {
    const f = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + start + ".topojson", "utf8"),
      ),
    ).find((r) => r.properties.row === 4425)!;
    const ids = (y: number, row = 4425, preview = true) =>
      markEasternIslands(
        [{ ...f, properties: { ...f.properties, row } }],
        y,
        preview,
      ).flatMap((r) => easternNotes(r.properties).map((n) => n.id));
    expect(ids(start)).toEqual(["polonnaruwa-" + start + "-lanka"]);
    expect(ids(end)).toEqual(ids(start));
    expect(ids(start - 1)).toEqual([]);
    expect(ids(end + 1)).toEqual([]);
    expect(ids(start, 4426)).toEqual([]);
    expect(ids(start, 4425, false)).toEqual(ids(start));
  },
);
