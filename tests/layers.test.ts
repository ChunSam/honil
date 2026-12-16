import { expect, it } from "vitest";
import { defaults, readLayers, visible } from "../src/data/layers";

it("accepts known settings and ignores invalid or unavailable storage", () => {
  expect(
    readLayers(() => '{"seas":"off","cities":"bad","extra":true}'),
  ).toEqual({ ...defaults, seas: "off" });
  for (const read of [
    () => "{",
    () => null,
    () => {
      throw Error();
    },
  ])
    expect(readLayers(read)).toEqual(defaults);
});
it("respects explicit choices at every zoom", () => {
  expect(
    ["auto", "on", "off"].map((mode) =>
      visible(mode as "auto" | "on" | "off", false),
    ),
  ).toEqual([false, true, false]);
  expect(visible("auto", true)).toBe(true);
});
