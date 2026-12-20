import { it, expect } from "vitest";
import { southAmericaKey } from "../scripts/boundaries/south-america";
it("tracks distinct mainland and island parts without assigning sovereignty", () => {
  expect(southAmericaKey("Q1", 0)).toBe("Q1-part0");
  expect(southAmericaKey("Q1", 2)).toBe("Q1-part2");
});
import { sam500Contacts } from "../scripts/boundaries/south-america";
it("covers three flagged half-degree windows and Chan Chan", () => {
  expect(sam500Contacts).toEqual(
    expect.arrayContaining([
      [-8.25, -78.75],
      [-8.25, -79.25],
      [-7.75, -79.25],
      [-8.11, -79.07],
    ]),
  );
});
