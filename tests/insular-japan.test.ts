import { it, expect } from "vitest";
import { islandVersions, honshuGaps } from "../src/data/roman-islands";
import type { Polygon } from "polygon-clipping";

it("keeps the northern interior and enclosed holes out of shoreline fills", () => {
  const mask: Polygon = [
    [
      [0, 0],
      [0, 0.1],
      [-0.01, 0.15],
      [0, 0.2],
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
  ];
  const input: Polygon = [
    [
      [0, 0],
      [0, 0.1],
      [0.1, 0.1],
      [0.1, 0.2],
      [0, 0.2],
      [0, 0.4],
      [1, 0.4],
      [1, 0],
      [0, 0],
    ],
    [
      [0.2, 0.2],
      [0.3, 0.2],
      [0.3, 0.3],
      [0.2, 0.2],
    ],
  ];
  expect(honshuGaps(mask, input, 1000)).toHaveLength(1);
});
it("only previews the unified Okinawa and documented Fukue windows", () => {
  const ids = (y: number) =>
    islandVersions(y, true).filter((s) => s.startsWith("island:insular-"));
  expect(ids(999)).toHaveLength(0);
  expect(ids(1000)).toHaveLength(1);
  expect(ids(1380)).toHaveLength(1);
  expect(ids(1385)).toHaveLength(2);
  expect(ids(1428)).toHaveLength(2);
  expect(ids(1429)).toHaveLength(3);
  expect(ids(1499)).toHaveLength(3);
  expect(ids(1500)).toHaveLength(0);
});
