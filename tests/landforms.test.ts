import { expect, it } from "vitest";
import { landforms } from "../src/data/landforms";
import { emptyGeography } from "../src/data/geography";
import { searchGeography } from "../src/panel/search";
import cities from "../data-src/cities.json";
import rivers from "../data-src/rivers.json";

it("keeps pilot landmarks sourced and distinct from earlier places", () => {
  const ids = new Set([...cities, ...rivers].map((r) => r.id));
  for (const f of landforms) {
    expect(ids.has(f.id)).toBe(false);
    ids.add(f.id);
    expect(f.lat).toBeGreaterThanOrEqual(36);
    expect(f.lat).toBeLessThan(38);
    expect(f.lng).toBeGreaterThanOrEqual(127);
    expect(f.lng).toBeLessThan(129);
    expect(f.source).toMatch(/^https:/);
  }
  expect(searchGeography(emptyGeography, "조령", {})[0].location.ko).toBe(
    "문경새재",
  );
  expect(searchGeography(emptyGeography, "산맥", {})[0].detail).toContain(
    "산맥",
  );
});
