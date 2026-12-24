import { it, expect } from "vitest";
import { inspectRing } from "../scripts/boundaries/regional-frontiers";
it("reads a reversed zero and refuses a broken continuation", () => {
  const arcs: [number[], number[]][] = [
    [
      [0, 0],
      [2, 0],
    ],
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [2, 0],
    ],
  ];
  expect(inspectRing(arcs, [-1, 1, 2])[0].long).toBe(true);
  expect(() => inspectRing(arcs, [0, 1, 2])).toThrow();
});
import { ownersByArc } from "../scripts/boundaries/regional-frontiers";
it("ties a shared segment to both source decisions even at arc zero", () => {
  expect(ownersByArc([0, -1, 2], ["A", "B", "C"]).get(0)).toEqual(["A", "B"]);
});
import { batchArgs } from "../scripts/boundaries/batch-args";
it("locks the regional stage to a valid queue", () => {
  expect(batchArgs(["--batch=0,3"])).toEqual({
    name: "0-central-north-asia",
    zone: 3,
  });
  expect(() => batchArgs(["--batch=8,3"])).toThrow();
  expect(() => batchArgs(["--batch=0,12"])).toThrow();
});
import { storesSides } from "../scripts/boundaries/regional-frontiers";
it("retains both decisions after the original BCE Southeast Asia archive", () => {
  expect(storesSides("0-southeast-asia")).toBe(false);
  expect(storesSides("1-southeast-asia")).toBe(true);
  expect(storesSides("0-south-asia")).toBe(true);
});
