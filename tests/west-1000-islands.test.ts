import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
import data from "../data-src/straits-islands.json";
it("limits seven island repairs to supported states", () => {
  expect(data.rules).toHaveLength(17);
  for (let y = 999; y <= 1500; y++) {
    const active = data.rules.filter((r) => r.start <= y && y <= r.end);
    expect(new Set(active.map((r) => r.index)).size).toEqual(active.length);
    expect(
      islandVersions(y, true)
        .filter((k) => k.startsWith("island:straits-"))
        .sort(),
    ).toEqual(active.map((r) => "island:" + r.id).sort());
    for (const r of active)
      expect(islandVersions(y).includes("island:" + r.id)).toBe(r.reviewed);
  }
  for (const [island, y] of [
    [3911, 1211],
    [3912, 1489],
    [43, 1355],
    [3694, 1309],
    [3697, 1346],
  ])
    expect(
      data.rules.some((r) => r.index === island && r.start <= y && r.end >= y),
    ).toBe(false);
});
