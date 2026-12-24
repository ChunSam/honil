import { expect, it } from "vitest";
import { participants } from "../scripts/boundaries/participants";
it("classifies each contact only against the current state", () => {
  const ids = ["early", "current", "future", "outside", "early", "current"];
  expect(participants(new Set(["current"]), ids)).toEqual({
    local: ["current"],
    adjacent: ["early", "future", "outside"],
  });
  expect(participants(new Set(["early", "future"]), ids)).toEqual({
    local: ["early", "future"],
    adjacent: ["current", "outside"],
  });
});
it("preserves distinct adjacent participants without local owners", () => {
  expect(participants(new Set(), ["near", "near", "far"])).toEqual({
    local: [],
    adjacent: ["near", "far"],
  });
});
