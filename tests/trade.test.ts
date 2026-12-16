import { it, expect } from "vitest";
import { activeSegments, trade, validateTrade } from "../src/data/trade";

it("keeps gaps, inclusive bounds, parallel branches and no year zero", () => {
  const [a, b] = trade.routes[0].segments;
  const segments = [
    {
      ...a,
      periods: [
        { from: -2, to: 1 },
        { from: 4, to: 4 },
      ],
    },
    { ...b, branch: "other", periods: [{ from: 1, to: 2 }] },
  ];
  expect(
    [-3, -2, -1, 0, 1, 2, 3, 4, 5].map(
      (year) => activeSegments(segments, year).length,
    ),
  ).toEqual([0, 1, 1, 0, 2, 1, 0, 1, 0]);
  expect(activeSegments([{ ...a, periods: [] }], 1)).toEqual([]);
});
it("validates sources, identifiers, dates, modes, branch continuity and stops", () => {
  expect(() => validateTrade(trade)).not.toThrow();
  for (const bad of [
    { periods: [{ from: 0, to: 2 }] },
    { periods: [{ from: 3, to: 2 }] },
    { stops: ["fake", "joryeong"] },
    { direction: "guess" },
    { source: "" },
    { mode: "?" },
    {
      geometry: [
        [0, 0],
        [1, 1],
      ],
    },
    { stops: ["mungyeong", "chungju"] },
  ]) {
    const clone = structuredClone(trade);
    Object.assign(clone.routes[0].segments[0], bad);
    expect(() => validateTrade(clone)).toThrow();
  }
});
it("limits the late Joseon example to the reference years", () => {
  expect(
    [1893, 1894, 1895, 1896].map(
      (y) => activeSegments(trade.routes[0].segments, y).length,
    ),
  ).toEqual([0, 2, 2, 0]);
});
it("records a destination without inventing a voyage track or arrival", () => {
  const { segments } = trade.routes[1];
  expect(
    [1322, 1323, 1324].map((y) => activeSegments(segments, y).length),
  ).toEqual([0, 1, 0]);
  expect(segments[0]).toMatchObject({
    direction: "intended",
    mode: "sea",
    evidence: "stops",
    stops: ["ningbo", "hakata"],
  });
});

import { visibleRoutes } from "../src/data/trade";
import { defaults, readLayers } from "../src/data/layers";
it("filters by mode and year without persisting temporary search results", () => {
  expect(defaults.routes).toBe("off");
  expect(readLayers(() => '{"routes":"sea"}').routes).toBe("sea");
  expect(readLayers(() => '{"routes":"bad"}').routes).toBe("off");
  for (const [year, mode, n] of [
    [1894, "all", 1],
    [1894, "land", 1],
    [1894, "sea", 0],
    [1895, "off", 0],
    [1323, "land", 0],
    [1323, "sea", 1],
    [1324, "all", 0],
  ] as const)
    expect(visibleRoutes(year, mode)).toHaveLength(n);
  expect(visibleRoutes(1323, "off", trade.routes[1])).toHaveLength(1);
  expect(visibleRoutes(1324, "off", trade.routes[1])).toHaveLength(0);
});
import { itineraryGroups } from "../src/data/trade";
it("combines consecutive entries only when their period and evidence match", () => {
  const route = trade.routes[0];
  expect(itineraryGroups(route).map((g) => g.ids)).toEqual([
    ["chungju", "joryeong", "mungyeong"],
  ]);
  const changed = structuredClone(route);
  changed.segments[1].periods[0].from++;
  expect(itineraryGroups(changed)).toHaveLength(2);
});
