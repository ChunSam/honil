import { expect, it } from "vitest";
import {
  inspect,
  verifyPair,
  historicalFeature,
} from "../scripts/boundaries/frontiers";
it("detects long lines, cyclic staircase turns and measures on WGS84", () => {
  const r = inspect([
    [0, 0],
    [1, 0],
    [1, 0.2],
    [0, 0.2],
    [0, 0],
  ]);
  expect(r[0].metres).toBeCloseTo(111319.491, 2);
  expect(r[0].long).toBe(true);
  expect(
    inspect([
      [0, 0],
      [0.1, 0],
      [0.1, 0.1],
      [0, 0.1],
      [0, 0],
    ]).every((x) => x.step),
  ).toBe(true);
});
it("rejects a shifted opposite side, duplicate direction and broken node", () => {
  expect(() =>
    verifyPair([
      [
        [0, 0],
        [1, 1],
      ],
      [
        [1, 1],
        [0, 0.01],
      ],
    ]),
  ).toThrow();
  expect(() =>
    verifyPair([
      [
        [0, 0],
        [1, 1],
      ],
      [
        [0, 0],
        [1, 1],
      ],
    ]),
  ).toThrow();
  verifyPair([
    [
      [0, 0],
      [1, 1],
    ],
    [
      [1, 1],
      [0, 0],
    ],
  ]);
});
it("names a treaty lead only for its pair and date without inferring a straight border", () => {
  expect(historicalFeature(["Q13414776", "Q7209"], -203, -203)).toBe(
    "honggou-investigation",
  );
  expect(historicalFeature(["Q13414776", "Q7209"], -204, -204)).toBe(
    "unlocated",
  );
  expect(historicalFeature(["Q7209", "Q28405"], -125, -111)).toBe(
    "paesu-investigation",
  );
});
import { seamType } from "../scripts/boundaries/frontiers";
it("does not treat a patch seam or a composite polity as an interstate line", () => {
  expect(seamType(["Q7209", "Q7209"], ["S008", "han-110-bce-lantau"])).toBe(
    "B06-seam",
  );
  expect(seamType(["Q5349053", "Q5349053"], ["S007"])).toBe("aggregate-review");
  expect(seamType(["Q7209", "Q13414776"], ["S008"])).toBeNull();
});
