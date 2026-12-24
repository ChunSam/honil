import { expect, it } from "vitest";
import { checkYears, components } from "../scripts/boundaries/inventory";
const rows = [
  { start: -2, end: 0, view: "default" },
  { start: 1, end: 1, view: "default" },
  { start: 1, end: 1, view: "alt" },
];
const views = (y: number) => (y === 1 ? ["default", "alt"] : ["default"]);
it("checks both sides of the missing year zero and every theory", () => {
  expect(checkYears(rows, views, -2, 1)).toBe(3);
  expect(() => checkYears(rows.slice(0, 2), views, -2, 1)).toThrow();
  expect(() => checkYears([...rows, rows[0]], views, -2, 1)).toThrow();
  expect(() => checkYears(rows.slice(1), views, -2, 1)).toThrow();
});
it("tracks every ring and component and rejects a broken ring", () => {
  const r = [
    [0, 0],
    [1, 0],
    [0, 1],
    [0, 0],
  ];
  expect(
    components({ type: "MultiPolygon", coordinates: [[r, r], [r]] }),
  ).toEqual([[3, 3], [3]]);
  expect(() =>
    components({ type: "Polygon", coordinates: [r.slice(0, 3)] }),
  ).toThrow();
});
import { historicalSlices } from "../scripts/remaining/export";
it("drops zero-only intervals after a recipe ending in 1 BCE", () => {
  expect(historicalSlices([-14, 0], 0)).toEqual([[-14, -1]]);
  expect(historicalSlices([-14, 0], 5)).toEqual([
    [-14, -1],
    [1, 5],
  ]);
  expect(historicalSlices([-14, 0, 1], 5)).toEqual([
    [-14, -1],
    [1, 5],
  ]);
  for (const end of [0, -1])
    expect(() =>
      checkYears([...rows, { start: 0, end, view: "ghost" }], views, -2, 1),
    ).toThrow();
});
