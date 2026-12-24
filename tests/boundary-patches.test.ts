import { it, expect, vi } from "vitest";
import { measurePatch, windows } from "../scripts/boundaries/patches";
import clip, { type Polygon } from "polygon-clipping";
function box(left: number, right: number, bottom = 0, top = 1): Polygon {
  return [
    [
      [left, bottom],
      [right, bottom],
      [right, top],
      [left, top],
      [left, bottom],
    ],
  ];
}
it("measures actual overlap and exposed edges without claiming missing jurisdiction", () => {
  const result = measurePatch(
    [box(0, 1)],
    [
      ["A", box(-1, 0.4)],
      ["B", box(0.3, 0.5)],
    ],
  );
  expect(result.unfilled / result.land).toBeCloseTo(0.5, 6);
  expect(result.duplicate / result.land).toBeCloseTo(0.1, 6);
  expect(result.exposed).toBeCloseTo(110.574, 2);
  expect(result.coast).toBeCloseTo(221.89, 1);
  expect(result.maximum).toBeCloseTo(55.66, 2);
});
it("ignores window seams and retains inland holes", () => {
  const land = box(0, 1);
  land.push(box(0.6, 0.8, 0.2, 0.8)[0]);
  const result = measurePatch([land], [["A", box(0, 0.5)]], [0, 0, 1, 1]);
  expect(result.coast).toBeCloseTo(177.22, 0.5);
  expect(result.exposed).toBeCloseTo(110.574, 2);
  expect(result.open).toBe(true);
});
it("visits all crossed half-degree cells without diagonal corner extras", () => {
  expect(windows([0.25, 0.25], [1.25, 1.25])).toEqual([
    [0, 0],
    [1, 1],
    [2, 2],
  ]);
  expect(windows([0.75, 0], [0.25, 0.1])).toEqual([
    [1, 0],
    [0, 0],
  ]);
});
import { connected, sourceKey } from "../scripts/boundaries/patches";
it("joins gaps over the ring origin but never crosses an assigned span", () => {
  expect(
    connected(
      [
        [true, 3],
        [false, 1],
        [true, 5],
        [false, 2],
        [true, 4],
      ],
      true,
    ),
  ).toEqual([7, 5]);
  expect(
    connected(
      [
        [true, 3],
        [false, 1],
        [true, 4],
      ],
      false,
    ),
  ).toEqual([3, 4]);
  expect(
    connected(
      [
        [true, 2],
        [true, 5],
      ],
      true,
    ),
  ).toEqual([7]);
});
it("separates political source holds on either side of the strait", () => {
  expect(sourceKey(1048, 119.77, 25.53)).toBe("fujian");
  expect(sourceKey(3386, 128.7, 34.9)).toBe("geoje");
  expect(sourceKey(4, 125.8, 39)).toBe("north-korea");
  expect(sourceKey(4, 127, 35)).toBe("samhan");
});
import { coastWindows } from "../scripts/boundaries/patches";
it("includes the three view 84 cells even when no individual edge splits", () => {
  const indices = [
    [251, 77],
    [250, 78],
    [250, 79],
  ];
  const land: Polygon[] = [
    [],
    [],
    [],
    [],
    indices.map(
      ([x, y]) => box(x / 2 + 0.01, x / 2 + 0.2, y / 2 + 0.01, y / 2 + 0.2)[0],
    ),
  ];
  const cells = coastWindows(
    indices.flatMap((_, r) => [
      [4, r, 0],
      [4, r, 1],
    ]),
    land,
  );
  expect([...cells]).toEqual([
    ["4,251,77", [0, 1]],
    ["4,250,78", [2, 3]],
    ["4,250,79", [4, 5]],
  ]);
});
import { shoreDistance } from "../scripts/boundaries/gaps";
it("uses neighbouring fill beyond an open window when measuring shore distance", () => {
  const here = box(0, 0.1),
    next = box(1.01, 1.5);
  const m = shoreDistance([here], box(0, 1), 0, () => false, [next]);
  expect(m.maximum).toBeCloseTo(50.65, 1);
  expect(m.coast).toBeCloseTo(310.95, 0);
});
import { lengths } from "../scripts/boundaries/patches";
it("includes empty edges in a run even without a split or a claim", () => {
  const runs = lengths(
    [
      [0, 0, 0],
      [0, 0, 1],
      [0, 0, 2],
      [0, 0, 3],
    ],
    [],
    [box(0, 1)],
  );
  expect(runs.size).toBe(4);
  expect(runs.get(0)?.[0]).toBeCloseTo(443.77, 1);
});
it("separates visible and water-covered parts of the old perimeter", () => {
  const result = measurePatch(
    [box(0, 1)],
    [["A", box(0, 0.5)]],
    undefined,
    [],
    () => [[0, 0.25]],
  );
  expect(result.screen?.water).toBeCloseTo(result.exposed / 4, 4);
  expect(result.screen?.dry).toBeCloseTo(result.exposed * 0.75, 4);
});

import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markEasternIslands } from "../src/data/roman-islands";
import med from "../data-src/mediterranean-islands.json";
import { displayBorders } from "../src/globe/border-display";
import { isLand, shoreFit } from "../src/globe/shore-fit";
it.each([
  [3911, 16, 2915],
  [3912, 15, 87],
])(
  "preserves full island area for component %i without clipping twice",
  (index, part, missing) => {
    const get = (name: string) =>
      JSON.parse(readFileSync("public/data/base/" + name, "utf8"));
    const base = toPolities(get("1.topojson"));
    const coast = get("coast.json");
    const rule = med.rules.find((r) => r.index === index)!;
    const land = [rule.ring] as Polygon;
    const measure = (rows: typeof base) => {
      const f = shoreFit(displayBorders(rows), (x, y) =>
        isLand(coast, x, y),
      ).find((f) => f.properties.row === 1062)!;
      const p = f.geometry.coordinates[part] as Polygon;
      return measurePatch(
        [land],
        [
          [f.properties.id, p],
          [f.properties.id, box(30, 31)],
        ],
      );
    };
    const original = measure(base),
      result = measure(markEasternIslands(base, 1, true));
    expect(original.unfilled).toBeGreaterThan(missing);
    expect(result.unfilled).toBe(0);
    expect(result.filled).toBe(result.land);
    expect(result.exposed).toBe(0);
  },
);
it.each([
  "Unable to complete output ring starting at [68.548, 23.697]",
  "Unable to find segment #8958067 [12.590505, 66.14761] -> [12.611800339176614, 66.15679450141019] in SweepLine tree.",
  "Infinite loop when passing sweep line over endpoints (too many sweep line segments).",
])(
  "retries a re-clipping failure against the original fills: %s",
  (message) => {
    const run = () =>
      measurePatch(
        [box(0, 1)],
        [
          ["A", box(-1, 0.4)],
          ["B", box(0.3, 0.5)],
        ],
        [0, 0, 1, 1],
      );
    const expected = run();
    const spy = vi.spyOn(clip, "difference").mockImplementationOnce(() => {
      throw new Error(message);
    });
    try {
      expect(run()).toEqual(expected);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy.mock.calls[1]).toEqual([
        [box(0, 1)],
        box(-1, 0.4),
        box(0.3, 0.5),
      ]);
    } finally {
      spy.mockRestore();
    }
  },
);
