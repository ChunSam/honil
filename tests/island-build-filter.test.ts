import { it, expect } from "vitest";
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
