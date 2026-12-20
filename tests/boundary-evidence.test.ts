import { it, expect } from "vitest";
import { qualifies } from "../scripts/boundaries/evidence";
const a = {
  from: 1816,
  to: 1819,
  box: [2, 40, 8, 46],
  role: "political",
  rights: "reuse",
  url: "https://example.org/map",
  edition: "1",
  crs: "CRS84",
  scale: 100000,
  tolerance: 80,
  controlError: 20,
};
const region = { start: 1818, end: 1819, box: [3, 41, 6, 45] };
it("rejects modern retrojection, incomplete coverage and incompatible reuse", () => {
  expect(qualifies(a, region)).toBe(true);
  for (const partial of [
    { from: 2024 },
    { to: 1818 },
    { box: [4, 40, 8, 46] },
    { role: "physical" },
    { rights: "unknown" },
    { rights: "reference" },
    { url: "" },
    { scale: 0 },
    { controlError: 90 },
    { edition: "" },
    { crs: "" },
    { tolerance: 0 },
  ])
    expect(qualifies({ ...a, ...partial }, region)).toBe(false);
});
