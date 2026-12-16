import { expect, it, vi } from "vitest";
import {
  clampYear,
  formatYear,
  parseYear,
  sliderToYear,
  yearFromEra,
  yearToSlider,
} from "../src/timeline/year";
import { createEpochSwitcher } from "../src/timeline/switcher";

it("formats Korean years", () => {
  expect(formatYear(-108)).toBe("기원전 108년");
  expect(formatYear(476)).toBe("476년");
});

it("maps consecutive slider positions to all selectable years without zero", () => {
  let position = yearToSlider(-3000);
  for (let year = -3000; year <= 2024; year++) {
    if (!year) continue;
    expect(yearToSlider(year)).toBe(position);
    expect(sliderToYear(position++)).toBe(year);
  }
});

it("clamps movement at both ends", () => {
  expect(clampYear(-3400)).toBe(-3000);
  expect(clampYear(2500)).toBe(2024);
  expect(sliderToYear(yearToSlider(-3000) - 100)).toBe(-3000);
  expect(sliderToYear(yearToSlider(2024) + 10)).toBe(2024);
});

it("reads only valid, selectable decimal years", () => {
  for (const query of [
    "",
    "?year=",
    "?year=0",
    "?year=-0",
    "?year=2.5",
    "?year=12x",
    "?year=1e3",
    "?year=-3001",
    "?year=2025",
  ])
    expect(parseYear(query)).toBe(476);
  expect(parseYear("?x=a&year=-108")).toBe(-108);
  expect(parseYear("?year=2024")).toBe(2024);
});

it("combines typed digits with the explicit era", () => {
  expect(yearFromEra("676", "ce")).toBe(676);
  expect(yearFromEra(" 1946 ", "ce")).toBe(1946);
  expect(yearFromEra("1", "bce")).toBe(-1);
  expect(yearFromEra("3000", "bce")).toBe(-3000);
  expect(yearFromEra("2024", "ce")).toBe(2024);
  for (const era of ["bce", "ce"] as const)
    for (const text of ["", " ", "0", "00", "-5", "+5", "2.5", "1e3", "3001"])
      expect(yearFromEra(text, era)).toBeUndefined();
  expect(yearFromEra("2025", "ce")).toBeUndefined();
});

const epochs = [1, 11, 21, 31].map((start) => ({ start, end: start + 9 }));
it("ignores stale results, deduplicates input and prefetches only current neighbors", async () => {
  let finish!: (value: number) => void;
  const slow = new Promise<number>((resolve) => (finish = resolve));
  const load = vi.fn(({ start }: { start: number }) =>
    start === 1 ? slow : Promise.resolve(start),
  );
  const show = vi.fn();
  const select = createEpochSwitcher(epochs, load, show);
  const first = select(1);
  await select(2);
  await select(22);
  await select(24);
  finish(1);
  await first;
  expect(show.mock.calls).toEqual([[21, 22]]);
  expect(load.mock.calls.flat()).toEqual([
    epochs[0],
    epochs[2],
    epochs[1],
    epochs[3],
  ]);
});

it("suppresses stale errors and permits retrying a failed selection", async () => {
  const load = vi
    .fn()
    .mockRejectedValueOnce(Error("old"))
    .mockRejectedValueOnce(Error("current"))
    .mockResolvedValue(11);
  const show = vi.fn();
  const select = createEpochSwitcher(epochs, load, show);
  const first = select(1);
  await expect(select(11)).rejects.toThrow("current");
  await first;
  await select(12);
  expect(show).toHaveBeenCalledWith(11, 12);
});

it("switches at overlay edges within an epoch, independent of ID order", async () => {
  const show = vi.fn();
  const select = createEpochSwitcher(
    epochs,
    async (e) => e.start,
    show,
    (year) => (year === 4 ? ["b", "a"] : year === 5 ? ["a", "b"] : []),
  );
  for (const year of [1, 3, 4, 5, 6, 11]) await select(year);
  expect(show.mock.calls).toEqual([
    [1, 1],
    [1, 4],
    [1, 6],
    [11, 11],
  ]);
});
