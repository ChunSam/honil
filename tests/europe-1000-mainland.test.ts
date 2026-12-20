import { it, expect } from "vitest";
import { pocketVersions } from "../src/data/coastal-pockets";
it("limits mainland repairs to reviewed source intervals", () => {
  const active = (y: number) => pocketVersions(y, true);
  expect(active(1284)).toEqual([]);
  expect(active(1285)).toEqual(["naples-1285"]);
  expect(active(1449)).toEqual(["naples-1285"]);
  expect(active(1450)).toEqual([]);
  expect(active(1459)).toEqual(["naples-1459"]);
  expect(active(1481)).toEqual(["naples-1459"]);
  expect(active(1482)).toEqual([
    "naples-1459",
    "provence-1482",
    "riviera-1482",
  ]);
  expect(active(1499)).toEqual(active(1482));
  expect(active(1500)).toEqual([]);
});
