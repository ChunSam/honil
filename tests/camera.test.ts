import { expect, it } from "vitest";
import { parseCamera } from "../src/globe/camera";

it("accepts decimal camera values and geographic limits", () => {
  expect(parseCamera("40,125,.35")).toEqual({
    lat: 40,
    lng: 125,
    altitude: 0.35,
  });
  expect(parseCamera("-90,-180,99")).toBeDefined();
  expect(parseCamera("90,180,1")).toBeDefined();
});
it.each([
  null,
  "",
  "1,2",
  "1,2,3,4",
  " ,2,3",
  "1,NaN,2",
  "1,2,Infinity",
  "91,2,3",
  "-91,2,3",
  "1,181,3",
  "1,-181,3",
  "1,2,0",
  "1,2,-1",
  "1,2,100",
])("ignores invalid camera %s", (raw) => {
  expect(parseCamera(raw)).toBeUndefined();
});
