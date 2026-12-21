import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  applyCoastDetours,
  coastDetourVersions,
  detour,
  markCoastDetours,
  setCoastDetours,
  type CoastDetours,
} from "../src/data/coast-detours";
import type { PolityFeature } from "../src/data/loader";

const square = [
  [0, 0],
  [0, 4],
  [4, 4],
  [4, 0],
  [0, 0],
];
const row = (id: string, rings = [square]) =>
  ({
    type: "Feature",
    properties: { id, name: id, source: "cliopatria" },
    geometry: { type: "Polygon", coordinates: rings },
  }) as unknown as PolityFeature;
const bump = {
  from: [4, 3],
  to: [4, 1],
  path: [
    [5, 3],
    [5, 1],
  ],
};
const data = () =>
  ({
    coast: "",
    paths: [bump],
    states: [{ from: 1800, to: 1810, rows: { A: [0] } }],
  }) as CoastDetours;

const apply = (rows: PolityFeature[], year: number) =>
  applyCoastDetours(markCoastDetours(rows, year));

describe("coast detours", () => {
  beforeEach(() => setCoastDetours(data()));
  afterEach(() => setCoastDetours());
  it("replaces the inland section and keeps the rest", () => {
    expect(detour(square, bump)).toEqual([
      [4, 1],
      [4, 0],
      [0, 0],
      [0, 4],
      [4, 4],
      [4, 3],
      [5, 3],
      [5, 1],
      [4, 1],
    ]);
  });
  it("works across the first vertex of the ring", () => {
    const ring = detour(square, {
      from: [1, 0],
      to: [0, 1],
      path: [[-1, -1]],
    })!;
    expect(ring).not.toContainEqual([0, 0]);
    expect(ring).toContainEqual([4, 4]);
    expect(ring[0]).toEqual(ring.at(-1));
  });
  it("ignores a detour whose ends are not on the ring", () => {
    expect(detour(square, { ...bump, from: [4.1, 3] })).toBeUndefined();
  });
  it("changes only the named country in the named years", () => {
    const rows = [row("A"), row("B")];
    const [a, b] = apply(rows, 1805);
    expect(a.geometry.coordinates[0]).toHaveLength(9);
    expect(b).toBe(rows[1]);
    expect(apply(rows, 1811)).toEqual(rows);
  });
  it("uses each detour once when a country has several rows", () => {
    const [a, b] = apply([row("A"), row("A")], 1805);
    expect(a.geometry.coordinates[0]).toHaveLength(9);
    expect(b.geometry.coordinates[0]).toHaveLength(5);
  });
  it("gives the same result each time the same rows are drawn", () => {
    const rows = markCoastDetours([row("A")], 1805);
    expect(applyCoastDetours(rows)).toEqual(applyCoastDetours(rows));
  });
  it("also follows the coast where a country is drawn by an overlay", () => {
    const overlay = row("A");
    overlay.properties.source = "overlay";
    const [shown] = apply([overlay], 1805);
    expect(shown.geometry.coordinates[0]).toHaveLength(9);
    // The reviewed recipe itself stays as it was.
    expect(overlay.geometry.coordinates[0]).toHaveLength(5);
  });
  it("adds the ground a detour could not reach as a part of its country", () => {
    const patch = [
      [
        [4, 0],
        [6, 1],
        [6, 0],
        [4, 0],
      ],
    ];
    setCoastDetours({
      ...data(),
      patches: [patch],
      states: [{ from: 1800, to: 1810, rows: {}, patches: { B: [0] } }],
    });
    const rows = [row("A"), row("B"), row("B")];
    const [a, b, b2] = apply(rows, 1805);
    expect(a).toBe(rows[0]);
    expect(b.geometry).toEqual({
      type: "MultiPolygon",
      coordinates: [[square], patch],
    });
    // A patch winds like the country's own outline, or the globe would fill
    // everything outside it.
    const reversed = [[...patch[0]].reverse()];
    setCoastDetours({
      ...data(),
      patches: [reversed],
      states: [{ from: 1800, to: 1810, rows: {}, patches: { B: [0] } }],
    });
    const [, turned] = apply([row("A"), row("B")], 1805);
    expect(turned.geometry.coordinates[1]).toEqual(patch);
    setCoastDetours({
      ...data(),
      patches: [patch],
      states: [{ from: 1800, to: 1810, rows: {}, patches: { B: [0] } }],
    });
    // Each patch is drawn once even if the country has several rows.
    expect(b2.geometry.coordinates).toEqual([square]);
    expect(apply(rows, 1811)).toEqual(rows);
  });
  it("names the active state", () => {
    expect(coastDetourVersions(1805)).toEqual(["detours:1800"]);
    expect(coastDetourVersions(1811)).toEqual([]);
  });
});
