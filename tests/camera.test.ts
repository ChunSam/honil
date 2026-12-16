import { expect, it } from "vitest";
import {
  clampCamera,
  eventCamera,
  formatCamera,
  parseCamera,
  viewportZoom,
} from "../src/globe/camera";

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

it("keeps the current zoom for events and brings distant views closer", () => {
  const place = { lat: 35, lng: -120 };
  for (const altitude of [0.35, 2.1, 3])
    expect(eventCamera(place, altitude)).toEqual({ ...place, altitude });
  expect(eventCamera(place, 99)).toEqual({ ...place, altitude: 3 });
  expect(eventCamera(place, 0.01)).toEqual({ ...place, altitude: 0.08 });
});

it("limits only the altitude of a valid view", () => {
  const place = { lat: -12.345678, lng: 179.5 };
  for (const [altitude, limited] of [
    [0.00055, 0.08],
    [0.08, 0.08],
    [0.4, 0.4],
    [3, 3],
    [99, 3],
  ])
    expect(clampCamera({ ...place, altitude })).toEqual({
      ...place,
      altitude: limited,
    });
});

it("round-trips camera positions including near-zero coordinates", () => {
  expect(
    parseCamera(
      formatCamera({ lat: 1e-10, lng: -179.123456, altitude: 0.00055 }),
    ),
  ).toEqual({
    lat: 0,
    lng: -179.123456,
    altitude: 0.00055,
  });
});

it("fits the mobile globe to the shorter side without changing desktop framing", () => {
  expect(viewportZoom(375, 740)).toBeCloseTo(375 / 740);
  expect(viewportZoom(390, 844)).toBeCloseTo(390 / 844);
  expect(viewportZoom(640, 800)).toBe(0.8);
  expect(viewportZoom(600, 375)).toBe(1);
  expect(viewportZoom(768, 1024)).toBe(1);
  expect(viewportZoom(1280, 800)).toBe(1);
});
