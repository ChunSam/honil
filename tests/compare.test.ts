import { expect, it } from "vitest";
import { begin, readPair, writePair, swap } from "../src/timeline/compare";
import { viewHref } from "../src/view-href";
it.each([
  [-3000, -2999],
  [-1, 1],
  [2024, 2023],
])("pairs %i", (a, b) => {
  const c = begin(a, "1,2,1");
  expect(c.years).toEqual([a, b]);
  expect(swap(swap(c))).toEqual(c);
  expect(swap(c).original).toEqual({ year: a, camera: "1,2,1" });
});
it("round trips equal dates and a direct return view", () => {
  const url = new URLSearchParams("camera=1,2,1&theory=x");
  const c = begin(475, "1,2,1", 475);
  c.side = 1;
  writePair(url, c);
  expect(
    readPair(new URL(viewHref("./", url), "https://localhost/").searchParams),
  ).toEqual(c);
  writePair(url, null);
  expect(readPair(url)).toBeNull();
  expect(url.get("theory")).toBe("x");
});
it.each([
  "year=0&compare=1",
  "year=1&compare=2025",
  "year=1&compare=0",
  "year=475",
  "compare=538",
])("ignores invalid %s", (q) =>
  expect(readPair(new URLSearchParams(q))).toBeNull(),
);
it("keeps the cancel snapshot while editing B", () => {
  const p = readPair(
    new URLSearchParams("year=538&compare=660&camera=1,2,1&side=b"),
  )!;
  expect(p.years[p.side]).toBe(660);
  p.years[0] = 475;
  expect(swap(p).original).toEqual({ year: 538, camera: "1,2,1" });
});
import { canSplit } from "../src/timeline/compare";
it("uses available map width and preserves fallback after loss", () => {
  expect(canSplit(799, false)).toBe(false);
  expect(canSplit(800, false)).toBe(true);
  expect(canSplit(1366, true)).toBe(false);
});
