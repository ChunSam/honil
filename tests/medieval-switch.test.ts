import { expect, it } from "vitest";
import { medievalSwitch } from "../scripts/boundaries/regional-islands";
it("bounds dated theory differences on both sides of the Silla transition", () => {
  expect(medievalSwitch(500, ["goguryeo-south-bay"])).toEqual([
    "Q28370",
    "Q28428",
  ]);
  expect(medievalSwitch(681, ["silla-north-daedong"])).toEqual([
    "Q28456",
    "Q9683",
  ]);
  expect(medievalSwitch(682, ["silla-north-yeseong"])).toEqual(["Q715257"]);
  expect(() => medievalSwitch(735, ["silla-north-daedong"])).toThrow();
  expect(() => medievalSwitch(700, ["goguryeo-south-bay"])).toThrow();
});
