import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
import { batchArgs } from "../scripts/boundaries/batch-args";
it("isolates the Cozumel replay and the late source polygon", () => {
  expect(batchArgs(["--batch=3,7", "--island-replay"]).name).toBe(
    "3-north-america-caribbean-replay",
  );
  for (const y of [1449, 1450, 1499, 1500]) {
    expect(islandVersions(y, true).includes("island:cozumel-1450")).toBe(
      y === 1450 || y === 1499,
    );
  }
});
