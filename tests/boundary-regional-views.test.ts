import { expect, it } from "vitest";
import { targets } from "../scripts/boundaries/regional-views";
it("expands a mainland window and retains all island rings", () => {
  expect(targets("4,210,34", [])).toEqual([
    [105, 17],
    [105, 17.5],
    [105.5, 17],
    [105.5, 17.5],
  ]);
  expect(targets("0", [[[[1, 2]], [[3, 4]]]])).toEqual([
    [1, 2],
    [3, 4],
  ]);
});
import { nearSouth } from "../scripts/boundaries/regional-views";
it("keeps possible southern India views including distant overviews", () => {
  expect(nearSouth([10, 76, 0.08])).toBe(true);
  expect(nearSouth([35, 130, 0.08])).toBe(false);
  expect(nearSouth([25, 100, 1])).toBe(true);
});
import { beforeSouth } from "../scripts/boundaries/before-south";
it("replays the pre-cut row without disabling unrelated BCE junctions", () => {
  const a = [52, 509, 599, 520].map((row) => ({ properties: { row } }));
  expect(beforeSouth(a as never).map((x) => x.properties.row)).toEqual([
    52, -1, -1, 520,
  ]);
  expect(a[1].properties.row).toBe(509);
});
import { westContacts, preWestFills } from "../scripts/boundaries/west-camera";
it("isolates the 30 changed views and both Crimean contacts", () => {
  expect(
    Array.from({ length: 106 }, (_, v) => westContacts(v)).filter(
      (a) => a.length,
    ),
  ).toHaveLength(30);
  expect(westContacts(40)).toHaveLength(2);
  expect(westContacts(23)).toContainEqual([36.854731, 34.509471]);
  const a = [138, 137, 406, 509].map((row) => ({ properties: { row } }));
  const before = preWestFills(a as never);
  expect(before.map((f) => f.properties.row)).toEqual([138, -1, 406, 509]);
  expect(before[2].properties).not.toBe(a[2].properties);
  expect(before[3].properties).toBe(a[3].properties);
});
import { nearWest } from "../scripts/boundaries/west-camera";
it("includes nearby and distant overview cameras around the two Crimean overlaps", () => {
  expect(nearWest([45.18, 33.78, 0.08], 40)).toBe(true);
  expect(nearWest([45.3, 34.98, 0.08], 64)).toBe(true);
  expect(nearWest([39.5, 37.6, 0.08], 44)).toBe(false);
  expect(nearWest([34, 49, 0.75], 44)).toBe(true);
  expect(nearWest([45.18, 33.78, 0.08], 65)).toBe(false);
});
