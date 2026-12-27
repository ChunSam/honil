import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { FittedState, StoredFile } from "../src/data/fitted.ts";
import type { PolityFeature } from "../src/data/loader";
import { signature } from "../src/data/fitted.ts";

const outline = {
  type: "Polygon" as const,
  coordinates: [
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
    ],
  ],
};
const row = {
  type: "Feature",
  geometry: outline,
  properties: {},
} as unknown as PolityFeature;
const state: FittedState = {
  from: 1700,
  to: 1701,
  source: signature([outline]),
  shapes: [
    {
      single: 1,
      parts: [
        [
          [
            [0, 2],
            [0, 0],
            [2, 2],
          ],
        ],
      ],
    },
  ],
  lines: {},
  exteriors: {},
};
const file: StoredFile = { shores: "shores-abc.json", states: [state] };
const epoch = { start: 1700, end: 1701, file: "1700.topojson" };
const answer = vi.fn(async (name: string): Promise<unknown> => {
  if (name === "fitted/1700.json") return file;
  if (name === "fitted/shores-abc.json") return [[1200000, 500000]];
  throw Error(name + ": HTTP 404");
});
const fetchData = answer as <T>(file: string) => Promise<T>;
let store: typeof import("../src/data/fitted-store.ts");
let globe: typeof import("../src/globe/stored-fit.ts");
beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv("DEV", false);
  answer.mockClear();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  store = await import("../src/data/fitted-store.ts");
  globe = await import("../src/globe/stored-fit.ts");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("draws the stored outline in its years only", async () => {
  expect(await store.loadFitted(epoch, fetchData)).toBe(true);
  expect(store.fittedVersions(1701)).toEqual(["fitted:1700"]);
  expect(store.fittedVersions(1702)).toEqual([]);
  const drawn = globe.storedFit([row], [row], 1700)!;
  expect(drawn.features[0].geometry.coordinates).toEqual([
    [
      [0, 0],
      [1, 0],
      [1.2, 0.5],
      [1, 1],
      [0, 0],
    ],
  ]);
  store.dropFitted(epoch.file);
  expect(globe.storedFit([row], [row], 1700)).toBeNull();
});

test("leaves earlier years, development and missing files to the browser", async () => {
  const early = { start: 1400, end: 1401, file: "1400.topojson" };
  expect(await store.loadFitted(early, fetchData)).toBe(false);
  expect(answer).not.toHaveBeenCalled();
  const missing = { start: 1800, end: 1801, file: "1800.topojson" };
  expect(await store.loadFitted(missing, fetchData)).toBe(false);
  vi.stubEnv("DEV", true);
  expect(await store.loadFitted(epoch, fetchData)).toBe(false);
});

test("a failed shore list can be loaded again", async () => {
  answer.mockImplementationOnce(async () => file);
  answer.mockImplementationOnce(async () => {
    throw Error("offline");
  });
  expect(await store.loadFitted(epoch, fetchData)).toBe(false);
  expect(await store.loadFitted(epoch, fetchData)).toBe(true);
});

test("other outlines refuse the stored fit once the extra data is there", async () => {
  await store.loadFitted(epoch, fetchData);
  const other = structuredClone(row);
  (other.geometry.coordinates as number[][][])[0][1][0] = 1.5;
  // The first map is drawn before the overlays arrive.
  expect(globe.storedFit([other], [other], 1700)).toBeNull();
  expect(store.fittedVersions(1700)).toHaveLength(1);
  const refused = vi.fn();
  expect(store.watchFitted(refused)).toBe(true);
  expect(globe.storedFit([other], [other], 1700)).toBeNull();
  expect(refused).toHaveBeenCalledExactlyOnceWith(1700);
  expect(store.fittedVersions(1700)).toEqual([]);
  // It stays refused, or the map would switch back and forth.
  expect(await store.loadFitted(epoch, fetchData)).toBe(false);
});
