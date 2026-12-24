import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markEasternIslands, easternNotes } from "../src/data/roman-islands";
it("shows approved Dongshan only on its assigned mainland", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/1.topojson", "utf8")),
  );
  const ids = (year: number, preview: boolean) =>
    markEasternIslands(rows, year, preview)
      .flatMap((f) => easternNotes(f.properties).map((r) => r.id))
      .filter((id) => id.endsWith("-dongshan"));
  expect(ids(1, true)).toEqual(["han-1-dongshan"]);
  expect(ids(1, false)).toEqual(["han-1-dongshan"]);
  expect(ids(6, true)).toEqual([]);
  expect(ids(30, true)).toEqual([]);
});
import { checkMainland } from "../scripts/boundaries/dongshan-mainland";
it("rejects changed ownership or area for the adjacent Dongshan mainland", () => {
  const a = {
    filled: 1689.3907050138228,
    ids: ["Q7209"],
    screen: { dry: 6.55, water: 0 },
    open: false,
    duplicate: 0,
  };
  expect(() =>
    checkMainland(a, { ...a, filled: 1689.3907050138241 }),
  ).not.toThrow();
  for (const change of [
    { ids: ["Q7352"] },
    { filled: a.filled + 1e-10 },
    { screen: { dry: 6.55, water: 1e-13 } },
    { duplicate: 1e-13 },
    { open: true },
  ])
    expect(() => checkMainland(a, { ...a, ...change })).toThrow();
});
