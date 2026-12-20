import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("preserves Balearic transition holds and only adds Formentera during supported periods", () => {
  for (const year of [
    499, 500, 533, 534, 535, 536, 704, 705, 910, 911, 925, 926, 935, 936, 999,
    1000,
  ]) {
    const active = islandVersions(year, true);
    const late = (year >= 911 && year <= 925) || (year >= 936 && year <= 999);
    expect(active.some((k) => k.includes("formentera-"))).toBe(late);
    expect(active.some((k) => k.includes("ibiza-"))).toBe(
      late || (year >= 500 && year <= 533) || (year >= 536 && year <= 704),
    );
  }
});
