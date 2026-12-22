import { expect, it } from "vitest";
import { awaitsReview, draftIds } from "../scripts/check-reviews";

it.each([
  ["# Awaiting human review\n\n## Korea", true],
  ["\n**Awaiting human review.** Draft", true],
  ["# AWAITING REVIEW", true],
  [
    "**Approved by the human reviewer on 2026-12-15.**\n\npending review",
    false,
  ],
  ["# Korea\n\nAwaiting human review", false],
  ["", false],
])("reads only the status line of %j", (markdown, expected) => {
  expect(awaitsReview(markdown)).toBe(expected);
});

it("reports source fragment recipes that are still drafts", () => {
  expect(
    draftIds([
      { id: "a", reviewed: true },
      { id: "b", reviewed: false },
    ]),
  ).toEqual(["b"]);
});
