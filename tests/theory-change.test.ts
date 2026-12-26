import { readFileSync } from "node:fs";
import { geoDistance } from "d3-geo";
import { expect, it } from "vitest";
import registry from "../data-src/theories.json";
import type { OverlayFeature } from "../src/data/merge";
import { changedPoints } from "../src/data/theory-change";
import { changeCamera } from "../src/globe/camera";

function overlay(
  theory: string,
  coordinates: number[][],
  extra = {},
): OverlayFeature {
  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [coordinates] },
    properties: { theory, from: 1, to: 9, ...extra },
  } as unknown as OverlayFeature;
}
const south = [
  [0, 0],
  [2, 0],
  [2, 1],
  [0, 1],
  [0, 0],
];
const north = [
  [0, 0],
  [2, 0],
  [2, 3],
  [0, 3],
  [0, 0],
];

it("keeps only the vertices that differ between two theories", () => {
  const rows = [overlay("a", south), overlay("b", north)];
  const points = [
    [2, 1],
    [0, 1],
    [2, 3],
    [0, 3],
  ];
  expect(changedPoints(rows, 5, "a", "b")).toEqual(points);
  expect(changedPoints(rows, 5, "a", "a")).toEqual([]);
  expect(changedPoints(rows, 10, "a", "b")).toEqual([]);
});

it("uses the whole outline when only one theory draws something", () => {
  const nothing = overlay("b", [], {});
  nothing.geometry = null;
  expect(
    changedPoints([overlay("a", south), nothing], 5, "a", "b"),
  ).toHaveLength(4);
});

const all = [
  [126, 38],
  [128, 39],
];
it("stays put while most of the change is on screen", () => {
  const view = { lat: 37, lng: 127, altitude: 0.4 };
  expect(changeCamera(all, view, () => true)).toBeUndefined();
  expect(changeCamera([], view, () => false)).toBeUndefined();
});

it("aims at a change that is off screen without zooming in", () => {
  const target = changeCamera(
    all,
    { lat: 0, lng: 0, altitude: 0.5 },
    () => false,
  )!;
  expect(target.lat).toBeCloseTo(38.5, 1);
  expect(target.lng).toBeCloseTo(127, 1);
  expect(target.altitude).toBe(0.5);
});

it("crosses the date line the short way", () => {
  const target = changeCamera(
    [
      [179, 0],
      [-179, 0],
    ],
    { lat: 0, lng: 0, altitude: 1 },
    () => false,
  )!;
  expect(Math.abs(target.lng)).toBeCloseTo(180);
});

// Each shipped pair, from a close view elsewhere: the target holds the change,
// so switching back and forth afterwards leaves the map still.
const features = JSON.parse(
  readFileSync("public/data/overlay/east-asia.geojson", "utf8"),
).features as OverlayFeature[];
it.each([
  ["nangnang", -100],
  ["goguryeo-south", 490],
  ["silla-north", 676],
])("fits the %s change in one move", (group, year) => {
  const [a, b] = registry.filter((t) => t.group === group);
  const points = changedPoints(features, year, a.id, b.id);
  expect(points.length).toBeGreaterThan(0);
  const target = changeCamera(
    points,
    { lat: 0, lng: 0, altitude: 0.08 },
    () => false,
  )!;
  const reach = target.altitude * Math.tan((25 * Math.PI) / 180);
  for (const [lng, lat] of points)
    expect(geoDistance([lng, lat], [target.lng, target.lat])).toBeLessThan(
      reach,
    );
});
