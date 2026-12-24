import { expect, it } from "vitest";
import { sourceIndex } from "../scripts/boundaries/frontier-source";
it("checks undirected source adjacency on the original grid without bridging omitted vertices", () => {
  const compare = sourceIndex(
    [
      [
        [1, 1],
        [2, 2],
        [3, 1],
        [3, 0],
        [1, 1],
      ],
    ],
    { scale: [0.01, 0.01], translate: [-1, -1] },
  );
  expect(compare([2, 2], [1.001, 1])).toBe("edge");
  expect(compare([1, 1], [3, 1])).toBe("nonadjacent");
  expect(compare([1, 1], [3.01, 1])).toBe("missing");
});
