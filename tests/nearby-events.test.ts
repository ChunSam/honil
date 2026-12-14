import { expect, it } from "vitest";
import { nearbyEvents, type HistoryEvent } from "../src/data/events";
import data from "../data-src/events/events.json";

function row(
  year: number,
  region: HistoryEvent["region"] = "east",
): HistoryEvent {
  return { ...data[0], id: region + year, year, region };
}

it("groups and sorts each region without changing the input, including both endpoints", () => {
  const rows = [
    row(501),
    row(500, "other"),
    row(476, "west"),
    row(451),
    row(450),
    row(502, "west"),
    row(460, "other"),
  ];
  expect(nearbyEvents(Object.freeze(rows), 476)).toEqual({
    east: [rows[3], rows[0]],
    west: [rows[2]],
    other: [rows[6], rows[1]],
  });
});

it.each([
  [-1, 25, 26],
  [1, -25, -26],
])("skips year zero when measuring from %i", (year, edge, outside) => {
  expect(nearbyEvents([row(edge), row(outside)], year)).toEqual({
    east: [row(edge)],
    west: [],
    other: [],
  });
});
