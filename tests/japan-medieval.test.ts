import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";

it("limits Japanese island additions to the proposed periods in both modes", () => {
  for (let y = 500; y <= 999; y++) {
    for (const preview of [false, true]) {
      const names = islandVersions(y, preview)
        .filter((k) => /-(awaji|yashiro|kyushu)$/.test(k))
        .sort();
      const era = y <= 792 ? "island:nara-" : "island:heian-";
      const start = y <= 792 ? 710 : 793;
      const expected =
        y >= 710 ? [era + start + "-awaji", era + start + "-yashiro"] : [];
      if (y >= 724) expected.push(era + Math.max(724, start) + "-kyushu");
      expect(names).toEqual(expected.sort());
    }
  }
});
