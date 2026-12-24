import { it, expect } from "vitest";
import { westKey } from "../scripts/boundaries/west";
it("keeps the SW Caspian handoff distinct from the Gulf and Red Sea", () => {
  expect(
    [
      [49.25, 39.8],
      [48, 30],
      [39, 21],
      [28, 38],
      [35, 34],
    ].map(([x, y]) => westKey("id", 0, [], x, y)),
  ).toEqual(["id-caspian", "id-gulf", "id-red", "id-aegean", "id-levant"]);
});
