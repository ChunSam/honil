import { it, expect } from "vitest";
import { coastWindows } from "../scripts/boundaries/patches";
it("partitions the American mainland and leaves islands intact", () => {
  const edges = [
    [1, 0, 0],
    [2, 0, 0],
  ];
  const land = [
    [],
    [
      [
        [-90.1, 20.1],
        [-89.9, 20.1],
      ],
    ],
    [
      [
        [-81, 23],
        [-80, 23],
      ],
    ],
  ] as import("polygon-clipping").MultiPolygon;
  const w = coastWindows(edges, land, 1);
  expect([...w.keys()]).toEqual(["1,-181,40", "1,-180,40", "2"]);
  expect(coastWindows(edges, land).has("1")).toBe(true);
});
