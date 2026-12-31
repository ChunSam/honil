import { expect, it } from "vitest";
import {
  joinParts,
  keepBefore,
  partYears,
  prunePatches,
} from "../scripts/boundaries/resume";
import type { CoastDetours } from "../src/data/coast-detours";

const plan = [
  { start: 1800, end: 1809 },
  { start: 1810, end: 1819 },
  { start: 1914, end: 1920 },
  { start: 1921, end: 1945 },
];
const point = (x: number) => ({ from: [x, 0], to: [x, 1], path: [] });
const data: CoastDetours = {
  coast: "c",
  paths: [0, 1, 2, 3].map(point),
  patches: [[[[0, 0]]], [[[1, 1]]]],
  states: [
    { from: 1800, to: 1819, rows: { a: [0, 1] }, patches: { a: [0] } },
    { from: 1914, to: 1945, rows: { a: [2], b: [1] }, patches: { b: [1] } },
    { from: 1950, to: 1960, rows: { a: [3] }, patches: {} },
  ],
};

it("keeps only what the states before the cut use", () => {
  const kept = keepBefore(data, plan, 1914);
  expect(kept.todo.map((s) => s.start)).toEqual([1914, 1921]);
  expect(kept.states.map((s) => s.from)).toEqual([1800]);
  expect(kept.paths).toHaveLength(2);
  expect(kept.patches).toHaveLength(1);
});

it("cuts a kept state that ran past the cut, without editing the input", () => {
  const kept = keepBefore(data, plan, 1921);
  expect(kept.states.at(-1)).toMatchObject({ from: 1914, to: 1920 });
  expect(kept.paths).toHaveLength(3);
  expect(data.states[1].to).toBe(1945);
});

it("keeps nothing without a year and rejects an unknown one", () => {
  const kept = keepBefore(data, plan);
  expect(kept).toMatchObject({ states: [], paths: [], patches: [] });
  expect(kept.todo).toEqual(plan);
  expect(() => keepBefore(data, plan, 1915)).toThrow();
});

it("joins separate builds into the same numbering as one build", () => {
  const [a, b, c] = data.states;
  // Each part numbers its own lists and splits a state at its first year.
  const first = { ...data, states: [{ ...a, to: 1809 }] };
  const second = {
    ...data,
    paths: [point(1), point(0)],
    patches: [data.patches![0]],
    states: [{ ...a, from: 1810, rows: { a: [1, 0] } }],
  };
  const third = { ...data, states: [b, c] };
  expect(joinParts([first, second, third])).toEqual(data);
});

it("reads the years of a part", () => {
  expect(partYears(["--part", "1500", "1599"])).toEqual([1500, 1599]);
  expect(partYears([])).toBeUndefined();
  expect(() => partYears(["--part", "1599", "1500"])).toThrow();
});

it("drops a patch only in the years when its country covers the ground", () => {
  const pruned = prunePatches(
    data,
    plan,
    ({ start }, id, patch) =>
      start === 1810 && id === "a" && patch === data.patches![0],
  );
  expect(pruned.states).toEqual([
    { from: 1800, to: 1809, rows: { a: [0, 1] }, patches: { a: [0] } },
    { from: 1810, to: 1819, rows: { a: [0, 1] }, patches: {} },
    { from: 1914, to: 1945, rows: { a: [2], b: [1] }, patches: { b: [1] } },
  ]);
  // Nothing covered: only the states outside the plan are gone.
  expect(prunePatches(data, plan, () => false)).toEqual({
    ...data,
    paths: data.paths.slice(0, 3),
    states: data.states.slice(0, 2),
  });
});
