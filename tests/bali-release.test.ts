import { it, expect } from "vitest";
import bali from "../data-src/bali-islands.json";
it("releases only the delegated Bali interval", () => {
  expect(bali.rules.map((r) => [r.id, r.start, r.end, r.reviewed])).toEqual([
    ["bali-922-main", 922, 999, true],
  ]);
});
