import { it, expect } from "vitest";
import { europeKey } from "../scripts/boundaries/europe";
import { windowClip } from "../scripts/boundaries/regional";
import { area, intersect } from "../scripts/remaining/measure";
import type { MultiPolygon } from "polygon-clipping";
it("tracks Crimea and Azov apart from the Aegean and western Mediterranean", () => {
  expect(
    [
      [33, 45],
      [38, 47],
      [25, 39],
      [14, 41],
      [5, 43],
    ].map(([x, y]) => europeKey("q", 0, [], x, y)),
  ).toEqual(["q-crimea", "q-azov", "q-aegean", "q-italy", "q-west"]);
});
it("keeps holes and islands across cached window boundaries", () => {
  const land: MultiPolygon = [
    [
      [
        [-9, -9],
        [9, -9],
        [9, 9],
        [-9, 9],
        [-9, -9],
      ],
      [
        [0, 0],
        [0, 3],
        [3, 3],
        [3, 0],
        [0, 0],
      ],
    ],
    [
      [
        [1, 1],
        [2, 1],
        [2, 2],
        [1, 2],
        [1, 1],
      ],
    ],
  ];
  const cut = windowClip(land);
  for (const extent of [
    [-0.5, -0.5, 3.5, 3.5],
    [0, 0, 3, 3],
    [1, 1, 2, 2],
    [-8, -8, 8, 8],
    [3.5, 3.5, 4, 4],
  ] as [number, number, number, number][]) {
    const [x, y, u, v] = extent;
    expect(area(cut(extent))).toBeCloseTo(
      area(
        intersect(land, [
          [
            [
              [x, y],
              [u, y],
              [u, v],
              [x, v],
              [x, y],
            ],
          ],
        ]),
      ),
      8,
    );
  }
});
