import { expect, it } from "vitest";
import { connectedGap } from "../scripts/boundaries/coastal-candidate";
const square = (x: number): [number, number][][] => [
  [
    [x, 0],
    [x + 1, 0],
    [x + 1, 1],
    [x, 1],
    [x, 0],
  ],
];
it("separates failed ring assembly from disconnected land", () => {
  expect(connectedGap(square(0), square(1))).toBe(true);
  expect(connectedGap(square(0), square(2))).toBe(false);
  expect(
    connectedGap(square(0), square(1), () => {
      throw Error("Unable to complete output ring starting at [0, 0]");
    }),
  ).toBe(null);
  expect(() =>
    connectedGap(square(0), square(1), () => {
      throw Error("unexpected");
    }),
  ).toThrow("unexpected");
});
