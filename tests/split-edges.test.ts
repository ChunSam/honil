import { expect, it } from "vitest";
import { splitEdges } from "../src/data/split-edges";

it("adds each point on an edge once, in the direction of the edge", () => {
  const ring = [
    [4, 0],
    [0, 0],
    [0, 4],
    [4, 4],
    [4, 0],
  ];
  const points = [
    [1, 0],
    [4, 1],
    [3, 0],
    [0, 2],
    [1, 0],
    [4, 3],
    [2, 2],
    [4, 4],
    [2, 0.1],
    [9, 0],
  ];
  expect(splitEdges(ring, points)).toEqual([
    [4, 0],
    [3, 0],
    [1, 0],
    [0, 0],
    [0, 2],
    [0, 4],
    [4, 4],
    [4, 3],
    [4, 1],
    [4, 0],
  ]);
});
