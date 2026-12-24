import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { peninsulaRules } from "../src/data/peninsula";

it("applies independent mainland masks while preserving transition rows", () => {
  for (const [year, owner, expected] of [
    [500, "Q583038", ["ostrogoth-italy-500"]],
    [534, "Q583038", []],
    [546, "Q12544", ["anatolia-510"]],
    [555, "Q12544", ["anatolia-510", "byzantine-italy-555"]],
    [561, "Q12544", ["anatolia-510", "byzantine-italy-555"]],
    [567, "Q12544", ["anatolia-510"]],
  ] as const) {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const p = rows.find((f) => f.properties.id === owner)!.properties;
    expect(peninsulaRules(p, true).map((r) => r.id)).toEqual(expected);
  }
});
import { coastAdditions } from "../src/data/peninsula";
import type { Polygon } from "polygon-clipping";
it("rejects entire gaps touching a western cut", () => {
  const mask: Polygon = [
    [
      [0, 0],
      [0, 2],
      [2, 2],
      [2, 0],
      [0, 0],
    ],
  ];
  const row: Polygon = [
    [
      [1, 0],
      [1, 2],
      [2, 2],
      [2, 0],
      [1, 0],
    ],
  ];
  expect(coastAdditions(mask, row, [], 3, 3, 0)).toEqual([]);
  expect(coastAdditions(mask, row, [], 3, 3, -1)).toHaveLength(1);
});
