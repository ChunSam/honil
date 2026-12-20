import { it, expect } from "vitest";
import { reviewedGroups } from "../scripts/reviewed-islands";
import config from "../vite.config";
import { resolve } from "node:path";
it("applies the review gate to island files named with an era", () => {
  const plugin = config.plugins?.[0];
  if (!plugin || typeof plugin !== "object" || !("load" in plugin))
    throw Error("Review plugin missing");
  const load: unknown = plugin.load;
  if (typeof load !== "function") throw Error("Expected callable loader");
  const result = load(resolve("data-src/europe-1000-islands.json"));
  expect(result).not.toBeNull();
  expect(
    JSON.parse(result!).rules.every(
      (r: { reviewed: boolean }) => r.reviewed === true,
    ),
  ).toBe(true);
});

it("ships only reviewed island groups and their outlines", () => {
  const ring = [[0, 0]];
  const group = (id: string, reviewed: boolean) => ({
    id,
    reviewed,
    spans: [{ islands: ["shared", id] }],
  });
  const kept = reviewedGroups({
    coast: "",
    groups: [group("a", true), group("b", false)],
    rings: { shared: ring, a: ring, b: ring },
  });
  expect(kept.groups.map((g) => g.id)).toEqual(["a"]);
  expect(Object.keys(kept.rings)).toEqual(["shared", "a"]);
});
