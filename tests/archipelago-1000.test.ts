import { expect, it } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("holds disputed Aegean transitions and stops at the end of the era", () => {
  for (const [y, indices] of [
    [1000, [893, 907]],
    [1085, [907]],
    [1094, [893, 907]],
    [1202, []],
    [1206, [893, 907]],
    [1220, [907]],
    [1260, []],
    [1279, [907]],
    [1305, [907]],
    [1333, [893, 907]],
    [1344, [907]],
    [1352, [893, 907]],
    [1402, [893]],
    [1407, [893, 907]],
    [1453, [893]],
    [1466, [893]],
    [1475, [907]],
    [1482, [893, 907]],
    [1499, [893, 907]],
    [1500, []],
  ] as const) {
    const active = islandVersions(y, true)
      .filter((id) => id.startsWith("island:archipelago-"))
      .map((x) => Number(x.split("-")[1]))
      .sort();
    expect(active, String(y)).toEqual(indices);
  }
});
