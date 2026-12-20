import { it, expect } from "vitest";
import { africaContacts } from "../scripts/boundaries/africa-camera";
it("selects dated island checks, excluding transitions", () => {
  expect(
    [-291, -216, -66, -50, -40, -31, -27].map(africaContacts).flat(),
  ).toHaveLength(1 + 3 + 4 + 4 + 2 + 2 + 4);
  expect(africaContacts(-292)).toEqual([]);
  expect(africaContacts(-40).map((x) => x.index)).toEqual([880, 3281]);
  expect(africaContacts(-27)).toHaveLength(4);
});
