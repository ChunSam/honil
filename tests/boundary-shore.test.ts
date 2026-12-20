import { expect, it } from "vitest";
import { landRuns } from "../scripts/boundaries/shore";
import type { Cell, CoastAtlas } from "../src/globe/world-coast";
function atlas(cell: Cell): CoastAtlas {
  const overview = Array(648).fill(0);
  overview[342] = Array(400).fill(0);
  overview[342][0] = cell;
  overview[342][1] = 1;
  return { overview, detail: [342] };
}
it("finds a bay between two dry endpoints even across cell boundaries", () => {
  const map = atlas([
    [0, 0, 250000, 0, 250000, 500000, 0, 500000],
    [0, 1, 2, 3, 2, 0],
    [],
  ]);
  expect(landRuns(map, [0, 0.25], [1, 0.25])).toEqual([
    [0, 0.25],
    [0.5, 1],
  ]);
  expect(landRuns(map, [1, 0.25], [0, 0.25])).toEqual([
    [0, 0.5],
    [0.75, 1],
  ]);
});
it("keeps narrow islands, excluding point tangencies", () => {
  const map = atlas([[50000, 0, 50001, 0, 50000, 500000], [0, 1, 2], []]);
  expect(landRuns(map, [0, 0], [0.5, 0])).toEqual([[0.1, 0.100002]]);
  expect(landRuns(map, [0, 0.5], [0.5, 0.5])).toEqual([]);
});
it("joins adjacent tiles and rejects unsplit longitude wraps", () => {
  expect(landRuns(atlas(1), [0, 0], [1, 0])).toEqual([[0, 1]]);
  expect(() => landRuns(atlas(0), [-179, 0], [179, 0])).toThrow();
});
import { checkRuns } from "../scripts/boundaries/shore";
it("rejects a missed inlet or extra land against the point lookup", () => {
  const map = atlas([
    [0, 0, 250000, 0, 250000, 500000, 0, 500000],
    [0, 1, 2, 3, 2, 0],
    [],
  ]);
  expect(() =>
    checkRuns(
      map,
      [0, 0.25],
      [1, 0.25],
      [
        [0, 0.25],
        [0.5, 1],
      ],
    ),
  ).not.toThrow();
  expect(() =>
    checkRuns(
      map,
      [0, 0.25],
      [1, 0.25],
      [
        [0, 0.25],
        [0.3, 1],
      ],
    ),
  ).toThrow();
  expect(() =>
    checkRuns(
      map,
      [0, 0.25],
      [1, 0.25],
      [
        [0, 0.2],
        [0.5, 1],
      ],
    ),
  ).toThrow();
});
it("preserves an exact six-decimal coastline instead of splitting it due to cancellation", () => {
  const map = atlas(0);
  map.overview[462] = Array(400).fill(0);
  const cells = map.overview[462] as Cell[];
  cells[351] = [
    [130626, 158881, 136811, 153998, 500000, 500000],
    [0, 1, 2],
    [],
  ];
  const a = [125.630626, 38.658881],
    b = [125.636811, 38.653998];
  expect(landRuns(map, a, b)).toEqual([[0, 1]]);
  expect(landRuns(map, b, a)).toEqual([[0, 1]]);
});
