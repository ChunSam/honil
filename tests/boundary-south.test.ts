import { expect, it } from "vitest";
import { southKey } from "../scripts/boundaries/south";
it("retains competing sources for southern overlaps and the transition to Kalinga", () => {
  expect(southKey("Q62943", 0, [-291, -285], 76, 11)).toBe("Q62943-south");
  expect(southKey("Q62943", 0, [-256, -248], 85, 20)).toBe("Q62943-kalinga");
  expect(southKey("Q42534", 0, [-3000, -2701], 70, 24)).toBe("Q42534-indus");
});
