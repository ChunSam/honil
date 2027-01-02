import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  applyCoastDetours,
  coastDetourVersions,
  detour,
  markCoastDetours,
  setCoastDetours,
  type CoastDetours,
} from "../src/data/coast-detours";
import {
  fillIslandGroups,
  markIslandGroups,
  setIslandGroups,
} from "../src/data/island-groups";
import { joinParts, twice } from "../src/data/join-parts";
import type { PolityFeature } from "../src/data/loader";
import { borderPaths } from "../src/globe/borders";
import { firstCrossing } from "../src/globe/ring-check";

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
  it("uses a state only with the theory it was measured with", () => {
    const made = data();
    setCoastDetours({
      ...made,
      states: [
        { ...made.states[0], theory: "one" },
        { ...made.states[0], theory: "two", rows: {} },
      ],
    });
    const rows = [row("A")];
    expect(markCoastDetours(rows, 1805)).toBe(rows);
    expect(markCoastDetours(rows, 1805, new Set(["three"]))).toBe(rows);
    const shown = (theory: string) =>
      applyCoastDetours(markCoastDetours(rows, 1805, new Set([theory])))[0]
        .geometry;
    expect(shown("one")).not.toEqual(rows[0].geometry);
    expect(shown("two")).toEqual(rows[0].geometry);
  });
  const patched = (patch: number[][]) => {
    setCoastDetours({
      ...data(),
      paths: [],
      patches: [[patch]],
      states: [{ from: 1800, to: 1810, rows: {}, patches: { A: [0] } }],
    } as CoastDetours);
    return apply([row("A")], 1805)[0].geometry;
  };
  it("joins a patch that lies along the coast", () => {
    const next = [
      [4, 1],
      [4, 3],
      [5, 3],
      [5, 1],
      [4, 1],
    ];
    for (const patch of [next, [...next].reverse()]) {
      const joined = patched(patch);
      expect(joined.type).toBe("Polygon");
      const [ring] = joined.coordinates as number[][][];
      expect(ring).toHaveLength(9);
      expect(ring).toContainEqual([5, 3]);
    }
  });
  it("keeps a patch apart when it only meets a corner", () => {
    const corner = [
      [4, 4],
      [4, 5],
      [5, 5],
      [5, 4],
      [4, 4],
    ];
    expect(patched(corner).coordinates).toHaveLength(2);
  });
  it("leaves a hole where a patch closes a ring of water, and fills holes", () => {
    const bracket = [
      [4, 0],
      [4, 1],
      [5, 1],
      [5, 3],
      [4, 3],
      [4, 4],
      [6, 4],
      [6, 0],
      [4, 0],
    ];
    const [outer, hole] = patched(bracket).coordinates as number[][][];
    expect(outer).toContainEqual([6, 4]);
    expect(outer).not.toContainEqual([5, 3]);
    expect(hole).toHaveLength(5);
    const gap = [
      [1, 1],
      [2, 1],
      [2, 2],
      [1, 2],
      [1, 1],
    ];
    setCoastDetours({
      ...data(),
      paths: [],
      patches: [[gap]],
      states: [{ from: 1800, to: 1810, rows: {}, patches: { A: [0] } }],
    } as CoastDetours);
    const [whole] = apply([row("A", [square, gap])], 1805);
    expect(whole.geometry.coordinates).toEqual([square]);
  });
  it("moves the evidence lines with the coast", () => {
    const land = row("A");
    Object.assign(land.properties, {
      source: "overlay",
      supportedSegments: [square.slice(0, 4)],
      unsupportedSegments: [square.slice(3)],
    });
    const [moved] = apply([land], 1805);
    const edges = (dashed: boolean) =>
      borderPaths(moved)
        .filter((p) => p.dashed === dashed)
        .flatMap((p) => p.points.slice(1).map((b, i) => [p.points[i], b]));
    expect(edges(true)).toEqual([
      [
        [4, 0],
        [0, 0],
      ],
    ]);
    // Nothing runs straight from (4, 3) to (4, 1) any more.
    expect(edges(false)).toHaveLength(7);
    expect(edges(false)).toContainEqual([
      [5, 3],
      [5, 1],
    ]);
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

it("cuts off the small knot where two pieces already overlapped", () => {
  const left = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0, 0],
    ],
    // Its last corner reaches a little into the left piece.
    right = [
      [1, 0],
      [2, 0],
      [2, 1],
      [0.999, 0.999],
      [1, 0.998],
      [1, 0],
    ];
  const joined = joinParts([left], [right])!;
  expect(joined).toHaveLength(1);
  expect(firstCrossing(joined[0])).toBeUndefined();
  expect(Math.abs(twice(joined[0]) / 2)).toBeCloseTo(2, 2);
});

it("joins two pieces that overlap a lot without counting ground twice", () => {
  const left = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0, 0],
    ],
    right = [
      [1, 0],
      [2, 0],
      [2, 1],
      [0.5, 0.9],
      [1, 0.5],
      [1, 0],
    ];
  const joined = joinParts([left], [right])!;
  expect(joined).toHaveLength(1);
  expect(firstCrossing(joined[0])).toBeUndefined();
  // The top of the right piece slopes from 1 down to 0.933 at the left one.
  expect(Math.abs(twice(joined[0]) / 2)).toBeCloseTo(1 + (1 + 14 / 15) / 2, 6);
});

it("joins the rest of an island to the piece that it was cut from", () => {
  // Built outlines are rounded to four decimals, about eleven metres.
  const rest = [
    [4.00004, 1.00003],
    [4.00004, 3.00002],
    [5, 3],
    [5, 1],
    [4.00004, 1.00003],
  ];
  setIslandGroups({
    coast: "",
    groups: [
      {
        id: "g",
        name_ko: "섬",
        sources: [],
        confidence: 2,
        reviewed: true,
        spans: [
          { from: 1800, to: 1810, owner: "A", islands: ["9-1"], replaces: [] },
        ],
      },
    ],
    rings: { "9-1": rest },
  });
  const [a] = applyCoastDetours(
    fillIslandGroups(markIslandGroups([row("A")], 1805)),
  );
  setIslandGroups();
  const parts = a.geometry.coordinates as number[][][][];
  expect(parts).toHaveLength(1);
  expect(Math.abs(twice(parts[0][0]) / 2)).toBeCloseTo(18, 3);
  expect(firstCrossing(parts[0][0])).toBeUndefined();
});

it("splits a hole that a piece closes off in the middle", () => {
  const outer = [
      [0, 0],
      [6, 0],
      [6, 6],
      [0, 6],
      [0, 0],
    ],
    hole = [
      [1, 1],
      [1, 5],
      [5, 5],
      [5, 1],
      [1, 1],
    ],
    // Starts on the lower side of the hole and runs over the upper one.
    dam = [
      [3, 1],
      [3.2, 1],
      [3.2, 3],
      [3.4, 5.0001],
      [2.8, 5.0001],
      [3, 3],
      [3, 1],
    ];
  const [edge, ...holes] = joinParts([outer, hole], [dam])!;
  expect(edge).toEqual(outer);
  expect(holes).toHaveLength(2);
  for (const ring of holes) expect(firstCrossing(ring)).toBeUndefined();
  // The dam covers 0.4 below its middle and 0.8 above it.
  const open = holes.reduce((sum, r) => sum + Math.abs(twice(r) / 2), 0);
  expect(open).toBeCloseTo(16 - 0.4 - 0.8, 3);
});
