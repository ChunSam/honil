import { it, expect } from "vitest";
import { convexGaps } from "../scripts/boundaries/gaps";
import type { Polygon } from "polygon-clipping";
const square: Polygon = [
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 0],
  ],
];
it("measures connected coastal gaps against a convex base in local kilometres", () => {
  const gaps = convexGaps(
    square,
    [
      [
        [-1, 0],
        [2, 0],
        [2, 1],
        [-1, 1],
        [-1, 0],
      ],
    ],
    0,
  );
  expect(gaps).toHaveLength(2);
  for (const g of gaps) {
    expect(g.maximum).toBeCloseTo(111.31949, 4);
    expect(g.coast).toBeCloseTo(2 * 111.31949 + 110.57428, 4);
  }
  expect(convexGaps(square, square, 0)).toEqual([]);
});
it("rejects concavities for the vertex maximum shortcut", () => {
  expect(() =>
    convexGaps(
      [
        [
          [0, 0],
          [1, 0],
          [0.2, 0.2],
          [0, 1],
          [0, 0],
        ],
      ],
      square,
      0,
    ),
  ).toThrow();
});
import { shoreDistance } from "../scripts/boundaries/gaps";
it("bounds the maximum missing shore distance between two separated fills", () => {
  const right: Polygon = [square[0].map(([x, y]) => [x + 3, y])];
  const coast: Polygon = [
    [
      [1, 0],
      [3, 0],
      [3, 0.1],
      [1, 0.1],
      [1, 0],
    ],
  ];
  const result = shoreDistance([square, right], coast, 0);
  expect(result.maximum).toBeCloseTo(111.31949, 3);
  expect(result.coast).toBeCloseTo(445.27796, 3);
});
