import { expect, it } from "vitest";
import { indexFills, scanShore } from "../scripts/boundaries/reverse";
const box = (a: number, b: number) => [
  [a, -1],
  [b, -1],
  [b, 1],
  [a, 1],
  [a, -1],
];
it("retains uncovered stretches, overlaps and an entire unassigned island", () => {
  const fills = indexFills([[[box(1, 3)]], [[box(2, 4)]]]);
  expect(scanShore(fills, [0, 0], [5, 0])).toEqual([
    [0, 0.2, []],
    [0.2, 0.4, [0]],
    [0.4, 0.6, [0, 1]],
    [0.6, 0.8, [1]],
    [0.8, 1, []],
  ]);
  expect(scanShore(fills, [0, 2], [5, 2])).toEqual([[0, 1, []]]);
});
it("tracks holes, coincident edges and reversed direction", () => {
  const fills = indexFills([
    [[box(0, 4), box(1, 2).map(([x, y]) => [x, y / 2])]],
  ]);
  expect(scanShore(fills, [4, 0], [0, 0])).toEqual([
    [0, 0.5, [0]],
    [0.5, 0.75, []],
    [0.75, 1, [0]],
  ]);
  expect(scanShore(fills, [-2, 1], [6, 1])).toEqual([
    [0, 0.25, []],
    [0.25, 0.75, [0]],
    [0.75, 1, []],
  ]);
});
it("distinguishes a tiny interval from a tangent vertex", () => {
  const fills = indexFills([
    [[box(1, 1.000001)]],
    [
      [
        [
          [0, 0],
          [1, 1],
          [-1, 1],
          [0, 0],
        ],
      ],
    ],
  ]);
  expect(scanShore(fills, [0, 0], [2, 0])).toEqual([
    [0, 0.5, []],
    [0.5, 0.5000005, [0]],
    [0.5000005, 1, []],
  ]);
});
import { coverage } from "../scripts/boundaries/reverse";
it("distinguishes co-located fragments from competing IDs", () => {
  const cases: [number, number, number[]][] = [
    [0, 0.2, [0, 1]],
    [0.2, 1, [1]],
  ];
  expect(coverage(cases, ["Q1", "Q1"])).toEqual({
    status: "full",
    shared: true,
  });
  expect(coverage(cases, ["Q1", "Q2"])).toEqual({
    status: "overlap",
    shared: false,
  });
  expect(() => coverage(cases, ["Q1"])).toThrow();
  expect(() => coverage([[0, 0.5, [0]]], ["Q1"])).toThrow();
});
it("does not manufacture a strip where a Nangnang coast ends at one point", () => {
  const a = [125.31601, 39.079535],
    b = [125.335053, 39.083441];
  const index = indexFills([
    [
      [
        [
          b,
          [125.35444444444, 39.079444444444],
          [125.4, 39.16],
          [125.28407, 39.089556],
          b,
        ],
      ],
    ],
  ]);
  expect(scanShore(index, a, b)).toEqual([[0, 1, []]]);
  expect(scanShore(index, b, a)).toEqual([[0, 1, []]]);
});
import { zhoushanViews } from "../scripts/boundaries/approved-views";
it("preserves every approved year when another island splits an epoch", () => {
  const start = [
    { start: -212, end: -207 },
    { start: -202, end: -112 },
  ];
  expect(zhoushanViews([...start, { start: -111, end: -1 }])).toBe(3);
  expect(
    zhoushanViews([
      ...start,
      { start: -111, end: -111 },
      { start: -110, end: -1 },
    ]),
  ).toBe(4);
  expect(() => zhoushanViews([...start, { start: -110, end: -1 }])).toThrow();
  expect(() => zhoushanViews([{ start: -212, end: -1 }])).toThrow();
});
import { checkClaim } from "../scripts/boundaries/reverse";
it("checks both sides of a coast claim against independent displayed identities", () => {
  const ids = ["A", "A", "B"];
  expect(() =>
    checkClaim(
      [
        [0, 0.4, [0]],
        [0.4, 1, [0, 1]],
      ],
      ids,
      "A",
    ),
  ).not.toThrow();
  expect(() =>
    checkClaim(
      [
        [0, 0.99, [0]],
        [0.99, 1, []],
      ],
      ids,
      "A",
    ),
  ).toThrow();
  expect(() => checkClaim([[0, 1, [0, 2]]], ids, "A")).toThrow();
  expect(() => checkClaim([[0, 1, [2]]], ids, "A")).toThrow();
});
