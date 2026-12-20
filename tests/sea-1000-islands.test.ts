import { expect, it } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("keeps gaps in Bali coverage, and clips both island fits to the audited period", () => {
  for (let y = 999; y <= 1500; y++) {
    const a = islandVersions(y, true).filter((s) =>
      s.startsWith("island:maritime-"),
    );
    const bali = y <= 1009 || (y >= 1046 && y <= 1235) || y >= 1285;
    expect(a.length, String(y)).toBe(
      y === 999 || y === 1500 ? 0 : 1 + Number(bali),
    );
  }
});
