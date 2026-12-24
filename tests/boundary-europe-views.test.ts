import { it, expect } from "vitest";
import { europeContacts } from "../scripts/boundaries/europe-camera";
it("covers all six island changes including both sides of Sardinia", () => {
  expect(
    [61, 62, 64, 70, 83, 105, 106].map((v) => europeContacts(v).length),
  ).toEqual([0, 1, 4, 5, 7, 7, 0]);
  expect(europeContacts(83)).toContainEqual([39.317, 3.12]);
});
