import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
import { batchArgs } from "../scripts/boundaries/batch-args";
it("separates African and European cross-checks from the earlier observations", () => {
  for (const [zone, slug] of [
    [5, "europe"],
    [6, "africa"],
  ] as const)
    expect(batchArgs(["--batch=3," + zone, "--island-replay"]).name).toBe(
      "3-" + slug + "-replay",
    );
  expect(() => batchArgs(["--batch=3,4", "--island-replay"])).toThrow();
});
it("keeps Malta and Gozo together only in selected Sicilian and Aragonese periods", () => {
  for (const y of [
    1138, 1139, 1278, 1279, 1284, 1294, 1304, 1305, 1384, 1385, 1414, 1415,
    1499, 1500,
  ]) {
    const ids = islandVersions(y, true).filter((id) =>
      id.startsWith("island:maltese-1000-"),
    );
    expect(ids.length, String(y)).toBe(
      (y >= 1139 && y <= 1278) ||
        (y >= 1305 && y <= 1384) ||
        (y >= 1415 && y <= 1499)
        ? 2
        : 0,
    );
  }
});
