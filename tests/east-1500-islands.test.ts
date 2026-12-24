import { it, expect } from "vitest";
import data from "../data-src/east-1500-islands.json";
import { islandVersions } from "../src/data/roman-islands";
it("isolates early modern claims and split sovereignty", () => {
  for (let y = 1499; y <= 1800; y++) {
    const active = data.rules.filter((r) => r.start <= y && r.end >= y);
    const masks = new Set(active.map((r) => r.index));
    expect(masks.size).toBe(active.length);
    expect(
      islandVersions(y, true)
        .filter((k) => k.startsWith("island:modern-east-"))
        .sort(),
    ).toEqual(active.map((r) => "island:" + r.id).sort());
    if (y === 1499 || y === 1800) expect(active.length).toBe(0);
    else {
      expect(masks.has(3747)).toBe(true);
      if (y >= 1600 && y <= 1601)
        for (const i of [16, 15, 6732]) expect(masks.has(i)).toBe(false);
      if ((y >= 1595 && y <= 1599) || (y >= 1636 && y <= 1639))
        expect(masks.has(1067)).toBe(false);
      if (y >= 1645 && y < 1687)
        for (const i of [1050, 1371, 1438]) expect(masks.has(i)).toBe(false);
      for (const i of [1316, 1057]) expect(masks.has(i)).toBe(y >= 1609);
    }
  }
});
import { batchArgs } from "../scripts/boundaries/batch-args";
it("isolates the early modern replay", () => {
  expect(batchArgs(["--batch=4,0", "--island-replay"]).name).toBe(
    "4-east-asia-replay",
  );
});
