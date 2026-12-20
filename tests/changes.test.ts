import { expect, it } from "vitest";
import { documentedChange } from "../src/data/changes";
import events from "../data-src/events/events.json";
import type { HistoryEvent } from "../src/data/events";
const source = events as HistoryEvent[];
it.each([
  [475, 476, "fall-of-hanseong", "Q28428"],
  [1391, 1392, "founding-of-joseon", "Q28208"],
] as const)("looks up %i in either direction", (a, b, id, who) => {
  for (const years of [
    [a, b],
    [b, a],
  ]) {
    const item = documentedChange(years, source, true)!;
    expect(item.event.id).toBe(id);
    expect(item.ids(a)).toContain(who);
    expect(documentedChange(years, [], true)).toBeUndefined();
    expect(documentedChange(years, source, false)).toBeUndefined();
    expect(
      documentedChange(
        years,
        source.map((e) => ({ ...e, sources: [] })),
        true,
      ),
    ).toBeUndefined();
  }
});
it("does not infer changes", () => {
  for (const pair of [
    [475, 475],
    [475, 477],
    [1259, 1260],
    [675, 676],
  ])
    expect(documentedChange(pair, source, true)).toBeUndefined();
});
import { historyComparisonCamera } from "../src/data/changes";
import { parseCamera } from "../src/globe/camera";
it.each([
  [475, 476, "fall-of-hanseong"],
  [1391, 1392, "founding-of-joseon"],
] as const)(
  "frames the documented event for a history comparison starting in %i",
  (a, b, id) => {
    const e = source.find((r) => r.id === id)!;
    expect(parseCamera(historyComparisonCamera([a, b], source))).toMatchObject({
      lat: e.lat,
      lng: e.lng,
      altitude: 0.2,
    });
    expect(historyComparisonCamera([a, b], [])).toBeNull();
  },
);
it("does not infer a map location for other comparisons", () => {
  expect(historyComparisonCamera([1815, 1816], source)).toBeNull();
});
