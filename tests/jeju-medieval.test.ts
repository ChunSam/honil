import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("keeps the Jeju source gap and the original owner transitions", () => {
  for (let y = 500; y <= 999; y++) {
    const target =
      y <= 681
        ? "tamna-500-jeju"
        : y < 748
          ? null
          : y < 936
            ? "silla-748-jeju"
            : "tamna-936-jeju";
    for (const preview of [false, true])
      expect(
        islandVersions(y, preview).filter((s) => s.endsWith("-jeju")),
      ).toEqual(target ? ["island:" + target] : []);
  }
});
