import { expect, it } from "vitest";
import { studyKeys } from "../scripts/boundaries/batch-scope";
it("preserves the established Asian key cuts", () => {
  expect(studyKeys[0]("Q1", 0, [], 124, 28)).toBe("Q1-peninsula-mid");
  expect(studyKeys[0]("Q2", 0, [], 131, 40)).toBe("Q2-east-north");
  expect(studyKeys[1]("Q3", 0, [], 107, 0)).toBe("Q3-east-mid");
});
