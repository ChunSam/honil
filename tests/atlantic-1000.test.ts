import { expect, it } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
import { batchArgs } from "../scripts/boundaries/batch-args";
it("limits Atlantic repairs to sampled states following the transitions", () => {
  const count = (y: number) =>
    islandVersions(y, true).filter((x) => x.startsWith("island:atlantic-"))
      .length;
  for (const [y, n] of [
    [1402, 0],
    [1407, 3],
    [1422, 3],
    [1429, 4],
    [1463, 5],
    [1475, 6],
    [1482, 6],
    [1487, 7],
    [1492, 8],
    [1497, 10],
    [1499, 10],
    [1500, 0],
  ])
    expect(count(y), String(y)).toBe(n);
});
it("keeps the B06 replay intact", () => {
  expect(batchArgs(["--batch=3,6", "--atlantic-replay"]).name).toBe(
    "3-africa-atlantic",
  );
  expect(() => batchArgs(["--batch=3,5", "--atlantic-replay"])).toThrow();
  expect(() =>
    batchArgs(["--batch=3,6", "--atlantic-replay", "--island-replay"]),
  ).toThrow();
});
