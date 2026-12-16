import { it, expect } from "vitest";
import { atYear, cityLabel } from "../src/data/geography";
import dates from "../data-src/geography-dates.json";
import cities from "../data-src/cities.json";
import { checkDates } from "../scripts/build-geography";
it("supports gaps, simultaneous roles and no year zero", () => {
  const ranges = [
    { from: -1, to: 1 },
    { from: 1, to: 1 },
  ];
  expect([-2, -1, 0, 1, 2].map((y) => atYear(ranges, y).length)).toEqual([
    0, 1, 0, 2, 0,
  ]);
});
it("switches capitals without inventing continuity", () => {
  expect(
    [474, 475, 476, 537, 538, 539, 659, 660, 661].map((y) =>
      atYear(dates.roles, y)
        .map((r) => r.place)
        .join(),
    ),
  ).toEqual([
    "",
    "gongju",
    "gongju",
    "gongju",
    "buyeo",
    "buyeo",
    "buyeo",
    "buyeo",
    "",
  ]);
});
it("distinguishes administrative names, modern references and gaps", () => {
  expect(
    [685, 686, 687, 756, 757, 758, 759].map(
      (y) => cityLabel(cities[0], dates, y, "past").title,
    ),
  ).toEqual([
    "공주 (현대)",
    "웅천주",
    "웅천주",
    "웅천주",
    "웅주",
    "웅주",
    "공주 (현대)",
  ]);
  expect(cityLabel(cities[1], dates, 538, "modern").title).toBe("부여 (현대)");
});
it("rejects invalid dates, missing references and unexplained overlaps", () => {
  for (const changes of [
    { from: 0 },
    { from: 540 },
    { place: "missing" },
    { polity: "unknown" },
    { source: "" },
  ])
    expect(() =>
      checkDates({ ...dates, roles: [{ ...dates.roles[0], ...changes }] }),
    ).toThrow();
  expect(() =>
    checkDates({ ...dates, names: [...dates.names, dates.names[0]] }),
  ).toThrow();
});
