import { expect, it } from "vitest";
import { reviewedIslands } from "../scripts/reviewed-islands";
it("omits draft rules from release modules before bundling", () => {
  const data = {
    coast: "url",
    rules: [
      { id: "ok", reviewed: true },
      { id: "draft", reviewed: false },
      { id: "unknown" },
    ],
  };
  expect(reviewedIslands(data)).toEqual({
    coast: "url",
    rules: [data.rules[0]],
  });
  expect(data.rules.length).toBe(3);
});
