import { it, expect, vi, afterEach, beforeEach } from "vitest";
import { createPlayback } from "../src/timeline/playback";
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});
function setup() {
  const years: number[] = [];
  const clock = createPlayback(
    async (y) => {
      years.push(y);
    },
    () => {},
  );
  return { clock, years };
}
it("plays selectable years and completes without overshoot", async () => {
  const { clock, years } = setup();
  clock.start(-2, 2, 10);
  await vi.advanceTimersByTimeAsync(1000);
  expect(years).toEqual([-2, -1, 1, 2]);
  expect(clock.status()).toBe("completed");
  expect(vi.getTimerCount()).toBe(0);
});
it("pauses, changes rate and restarts without two clocks", async () => {
  const { clock, years } = setup();
  clock.start(475, 480, 1);
  await vi.advanceTimersByTimeAsync(1000);
  clock.pause();
  await vi.advanceTimersByTimeAsync(2000);
  expect(years).toEqual([475, 476]);
  clock.play();
  clock.play();
  clock.speed(5);
  await vi.advanceTimersByTimeAsync(200);
  expect(years.at(-1)).toBe(477);
  clock.start(1, 1, 1);
  await vi.advanceTimersByTimeAsync(2000);
  expect(years.slice(3)).toEqual([1]);
  expect(clock.status()).toBe("completed");
});
it.each([
  [2, 1],
  [0, 1],
  [-3001, 1],
  [2024, 2025],
  [1.2, 3],
])("rejects invalid range %i %i", (a, b) =>
  expect(() => setup().clock.start(a, b, 1)).toThrow(),
);
it("uses one tick per presentation even after a clock jump", async () => {
  const { clock, years } = setup();
  clock.start(2023, 2024, 1);
  await vi.advanceTimersByTimeAsync(0);
  vi.setSystemTime(Date.now() + 99999);
  await vi.advanceTimersByTimeAsync(1000);
  expect(years).toEqual([2023, 2024]);
  clock.start(-3000, -3000, 5);
  await vi.advanceTimersByTimeAsync(0);
  expect(years.at(-1)).toBe(-3000);
});
import { presentYear } from "../src/timeline/present";
import fixtures from "./fixtures/playback.json";
import { createEpochSwitcher } from "../src/timeline/switcher";
it("never commits an obsolete seek, waits for readiness and retries", async () => {
  let release!: () => void;
  const load = vi
    .fn()
    .mockReturnValueOnce(new Promise<void>((r) => (release = r)))
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValue(undefined);
  const commit = vi.fn();
  const clock = createPlayback(presentYear(load, commit), () => {});
  clock.start(475, 476, 10);
  await vi.advanceTimersByTimeAsync(500);
  expect(clock.status()).toBe("waiting");
  clock.pause();
  release();
  await vi.advanceTimersByTimeAsync(0);
  expect(commit).not.toHaveBeenCalled();
  clock.play();
  await vi.advanceTimersByTimeAsync(0);
  expect(clock.status()).toBe("error");
  clock.play();
  await vi.advanceTimersByTimeAsync(100);
  expect(commit.mock.calls.flat()).toEqual([475, 476]);
});
it("commits each year even on a reused mesh and switches overlay in 676", async () => {
  const render = vi.fn(),
    dates: number[] = [];
  const select = createEpochSwitcher(
    [{ start: 674, end: 681 }],
    async () => 674,
    render,
    (y) => (fixtures.find((f) => f.year === y)?.theory ? ["silla"] : []),
  );
  const show = presentYear(
    async () => {},
    async (y) => {
      await select(y);
      dates.push(y);
    },
  );
  for (const y of [674, 675, 676]) await show(y, () => true);
  expect(dates).toEqual([674, 675, 676]);
  expect(render.mock.calls).toEqual([
    [674, 674],
    [674, 676],
  ]);
});
import { eventStops } from "../src/timeline/stops";
import records from "../data-src/events/events.json";
import type { HistoryEvent } from "../src/data/events";
it("groups exact event years, filters IDs and includes both endpoints", async () => {
  const all = records as HistoryEvent[];
  const events = [
    ...all,
    { ...all.find((e) => e.year === 668)!, id: "duplicate-year" },
  ];
  const stops = eventStops(events, "all");
  expect(stops.get(668)).toHaveLength(2);
  expect(stops.has(675)).toBe(false);
  expect([...eventStops(events, new Set(["gibolpo"])).keys()]).toEqual([676]);
  expect(eventStops(events, new Set()).size).toBe(0);
  const hit: number[] = [];
  const clock = createPlayback(
    async () => {},
    (s, y) => {
      if (s === "paused" || s === "completed") hit.push(y);
    },
    (y) => stops.has(y),
  );
  clock.start(660, 676, 10);
  for (const y of [660, 668, 676]) {
    await vi.advanceTimersByTimeAsync(5000);
    expect(hit.at(-1)).toBe(y);
    clock.play();
    clock.play();
  }
  expect(hit).toEqual([660, 668, 676]);
  expect(clock.status()).toBe("completed");
});
import { playRange } from "../src/timeline/play-range";
it("reads explicit eras and rejects reversed or zero years", () => {
  expect(playRange("bce", "1", "ce", "2")).toEqual([-1, 2]);
  expect(playRange("ce", "1", "bce", "1")).toBeUndefined();
  expect(playRange("ce", "0", "ce", "1")).toBeUndefined();
});
import { playNotice } from "../src/timeline/notices";
it("does not announce intermediate or uncommitted event years", () => {
  expect(playNotice("waiting", 660, 659)).toBe("");
  expect(playNotice("playing", 660, 660)).toBe("");
  expect(playNotice("paused", 660, 659)).not.toContain("660");
  expect(playNotice("completed", 676, 676)).toContain("676년");
  expect(playNotice("error", 676, 675)).toContain("재시도");
});
it("includes presentation time in the rate and cancels repeated starts", async () => {
  const years: number[] = [];
  const clock = createPlayback(
    async (y) => {
      years.push(y);
      await new Promise((r) => setTimeout(r, 30));
    },
    () => {},
  );
  for (let n = 0; n < 20; n++) {
    clock.start(475, 676, 10);
    clock.stop();
  }
  await vi.advanceTimersByTimeAsync(1000);
  expect(years).toHaveLength(20);
  years.length = 0;
  clock.start(475, 676, 10);
  await vi.advanceTimersByTimeAsync(1000);
  expect(years.at(-1)).toBe(485);
  clock.stop();
  await vi.advanceTimersByTimeAsync(5000);
  expect(vi.getTimerCount()).toBe(0);
});
