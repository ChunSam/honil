import { expect, it } from "vitest";
import { planFrames, visible } from "../scripts/boundaries/views";
it("covers intermediate positions of long edges and separates the cameras", () => {
  const parts = [
    [
      [
        [102, 27],
        [122, 27],
        [118, 29],
        [102, 27],
      ],
    ],
  ];
  const { frames, components } = planFrames(parts);
  expect(components).toHaveLength(1);
  expect(new Set(components[0].sides).size).toBe(2);
  for (let x = 102; x <= 122; x += 0.01)
    expect(
      components[0].walk.some(
        (i) => frames[i][2] === 0.08 && visible(frames[i], x, 27),
      ),
    ).toBe(true);
});
it("tracks multiple parts, every ring and shared cameras without merging identities", () => {
  const p = [
    [
      [115, 34],
      [116, 34],
      [116, 35],
      [115, 34],
    ],
    [
      [115.5, 34.1],
      [115.6, 34.1],
      [115.6, 34.2],
      [115.5, 34.1],
    ],
  ];
  const result = planFrames([p, p]);
  expect(result.components[0].walk).toEqual(result.components[1].walk);
  expect(result.components[0].samples).toBeGreaterThan(
    planFrames([[p[0]]]).components[0].samples,
  );
  expect(result.components[0].walk.length).toBeGreaterThan(0);
});
import { assertCameraAxis } from "../scripts/boundaries/axis";
it("rejects a correct position looking at the previous camera target", () => {
  assertCameraAxis([0, 0, 108], [0, 0, -1]);
  expect(() => assertCameraAxis([0, 0, 108], [0.01, 0, -0.99995])).toThrow();
});
import { difference } from "../scripts/boundaries/verify-views";
it("separates low contrast JPEG noise and rejects unequal rasters", () => {
  const a = Buffer.from([1, 1, 1, 255, 1, 2, 1, 255]);
  expect(difference(a, Buffer.from([2, 1, 1, 255, 1, 99, 1, 255]))).toBe(1);
  expect(() => difference(a, a.subarray(4))).toThrow();
});
import { flanks } from "../scripts/boundaries/views";
it("covers each exposure from both sides even for a wide island", () => {
  const points = [
    [110, 30],
    [116, 31],
    [116.1, 31.1],
  ];
  const frames: Parameters<typeof flanks>[0] = [];
  const pairs = flanks(frames, points);
  expect(pairs.length).toBe(2);
  for (const [x, y] of points)
    expect(
      pairs.some(
        ([w, e]) =>
          frames[w][1] < x &&
          frames[e][1] > x &&
          visible(frames[w], x, y) &&
          visible(frames[e], x, y),
      ),
    ).toBe(true);
});
import { interior } from "../scripts/boundaries/interior";
it("retains a new patch but separates one pixel edge shifts", () => {
  const a = Buffer.alloc(4 * 25),
    b = Buffer.alloc(4 * 25);
  b.fill(200, 4 * 10, 4 * 15);
  a.fill(200, 4 * 5, 4 * 10);
  expect(interior(a, b, 5)).toBe(0);
  expect(interior(Buffer.alloc(4 * 25), b, 5)).toBe(5);
});
