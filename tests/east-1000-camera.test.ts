import { it, expect } from "vitest";
import { laterContacts } from "../scripts/boundaries/east-500-camera";
it("covers the later island windows, Honshu gaps and restored points without crossing the period", () => {
  expect(laterContacts(293)).toContainEqual([37, 140.87]);
  expect(laterContacts(321)).toContainEqual([
    38.046010295808294, 70.29764276738834,
  ]);
  expect(laterContacts(361)).toContainEqual([35.32, 139.99]);
  expect(laterContacts(362)).toEqual([]);
});
