import { expect, it } from "vitest";
import source from "../data-src/held-islands.json";
import { heldVersions, isHeld, keepHeld } from "../src/data/held-islands";
import { displayVersions } from "../src/data/merge";
import { shoreFit } from "../src/globe/shore-fit";
import type { PolityFeature } from "../src/data/loader";

const square = (
  [x, y]: number[],
  r: number,
  properties: object = { source: "cliopatria" },
) =>
  ({
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [x - r, y + r],
          [x + r, y + r],
          [x + r, y - r],
          [x - r, y - r],
          [x - r, y + r],
        ],
      ],
    },
    properties,
  }) as PolityFeature;
// Even-odd over every ring, so a hole counts as outside.
const paints = ({ geometry: g }: PolityFeature, [x, y]: number[]) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates)
    .flat()
    .flatMap((r) => r.slice(1).map((b, i) => [r[i], b]))
    .filter(
      ([[u, v], [c, d]]) =>
        v > y !== d > y && x < ((c - u) * (y - v)) / (d - v) + u,
    ).length %
    2 ===
  1;

it("holds islands in their years only", () => {
  for (const { mask, from, to } of source.islands) {
    expect(isHeld(mask, from) && isHeld(mask, to)).toBe(true);
    const spans = source.islands.filter((i) => i.mask === mask);
    for (const year of [from - 1, to + 1])
      if (!spans.some((i) => i.from <= year && year <= i.to))
        expect(isHeld(mask, year)).toBe(false);
  }
  expect(isHeld(94, 1700)).toBe(false);
  expect(heldVersions(1450)).toEqual([]);
});
it("clears a held island that only the fit had reached", () => {
  for (const { at, from } of source.islands) {
    const before = [square([at[0] - 3, at[1]], 1)],
      after = [square(at, 1.2)];
    const [kept] = keepHeld(before, after, from);
    expect(paints(after[0], at)).toBe(true);
    expect(paints(kept, at)).toBe(false);
    expect(paints(kept, [at[0] - 1.1, at[1]])).toBe(true);
  }
});
it("restores the part of a held island that the source paints", () => {
  const [{ at, from }] = source.islands;
  const [kept] = keepHeld(
    [square(at, 0.002)],
    [square([at[0] + 1, at[1]], 0.5)],
    from,
  );
  expect(paints(kept, at)).toBe(true);
  expect(paints(kept, [at[0] + 1, at[1]])).toBe(true);
});
it("returns the same rows when nothing is held or changed", () => {
  const rows = [square([10, 50], 1)];
  expect(keepHeld(rows, rows, 1450)).toBe(rows);
  expect(keepHeld(rows, rows, 1700)[0]).toBe(rows[0]);
});
it("keeps Kastellorizo out of Turkey", () => {
  expect(isHeld(5770, 1912)).toBe(false);
  for (const year of [1913, 1930, 2024]) expect(isHeld(5770, year)).toBe(true);
});
it("redraws when a held island starts or ends", () => {
  const key = (year: number) => displayVersions([], year, null).join();
  for (const { from, to } of source.islands) {
    expect(key(from)).not.toBe(key(from - 1));
    if (to < 2024) expect(key(to)).not.toBe(key(to + 1));
  }
});
it("leaves a border across Coloane where the source drew it", () => {
  const { at } = source.islands[0];
  const claim = square(at, 0.005);
  // A square of land around the island stands in for the coast.
  const land = (x: number, y: number) =>
    x > 113.53 && x < 113.59 && y > 22.1 && y < 22.17;
  const spot = [at[0] + 0.008, at[1]];
  const shown = (year: number) =>
    shoreFit([claim], land, true, "current", year)[0];
  expect(paints(shown(1700), spot)).toBe(false);
  expect(paints(shown(1800), spot)).toBe(true);
});
