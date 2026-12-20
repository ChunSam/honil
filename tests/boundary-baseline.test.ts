import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import jpeg from "jpeg-js";
import { strips, profile } from "../scripts/boundaries/baseline";
it.each(["france", "italy"])("rejects the recorded 1818 %s coast", (name) => {
  const im = jpeg.decode(
    readFileSync("docs/review/boundaries/" + name + "-before.jpg"),
  );
  expect(strips(im)).toBeGreaterThan(50);
});
it("does not flag water, a narrow strait or a neutral island surrounded by water", () => {
  const sea = [44, 78, 114, 255],
    gray = [180, 184, 163, 255],
    fill = [130, 160, 215, 255];
  for (const row of [
    [sea, gray, gray, gray, sea],
    [fill, sea, fill],
    [fill, fill, sea, sea],
  ])
    expect(
      strips({ width: row.length, height: 1, data: Buffer.from(row.flat()) }),
    ).toBe(0);
  expect(
    strips({
      width: 5,
      height: 1,
      data: Buffer.from([sea, gray, gray, gray, fill].flat()),
    }),
  ).toBeGreaterThan(0);
});
it("finds long inland coastal runs and stair steps without forcing straight borders to bend", () => {
  const r = [
    [0, 0],
    [3, 0],
    [3, -1],
    [0, -1],
    [0, 0],
  ];
  expect(profile(r, (_, y) => y <= 0.1).coastal).toBeGreaterThan(0);
  expect(profile(r, () => true).coastal).toBe(0);
  expect(profile(r, () => true).stairs).toBe(0);
  expect(
    profile(
      [
        [0, 0],
        [0, 0.1],
        [0.1, 0.1],
        [0.1, 0.2],
        [0.2, 0.2],
        [0.2, 0],
        [0, 0],
      ],
      () => true,
    ).stairs,
  ).toBeGreaterThan(0);
});

import { ownershipErrors } from "../scripts/boundaries/baseline";
it("detects an assigned fill on an unassigned island independently of coast strips", () => {
  const water = "sea",
    neutral = "land",
    a = "state-a",
    b = "state-b";
  const expected = [water, neutral, water, a, water];
  expect(ownershipErrors(expected, [water, neutral, water, a, water])).toEqual(
    [],
  );
  expect(ownershipErrors(expected, [water, a, water, a, water])).toEqual([1]);
  expect(ownershipErrors(expected, [water, neutral, water, b, water])).toEqual([
    3,
  ]);
  expect(
    ownershipErrors(expected, [water, neutral, a, neutral, water]),
  ).toEqual([2, 3]);
  expect(() => ownershipErrors(expected, [water])).toThrow();
});
