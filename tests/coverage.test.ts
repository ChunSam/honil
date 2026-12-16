import { expect, it } from "vitest";
import records from "../data-src/events/events.json";
import { searchEvents } from "../src/panel/search";
import { nearbyEvents, type HistoryEvent } from "../src/data/events";
const events = records as HistoryEvent[];
it("keeps titles unique by year and uses consistent reference points", () => {
  expect(new Set(events.map((e) => e.year + e.title_ko)).size).toBe(
    events.length,
  );
  const seen = new Map<string, string>();
  for (const e of events) {
    const point = [e.lng, e.lat].join();
    expect(seen.get(e.place_wikidata) ?? point).toBe(point);
    seen.set(e.place_wikidata, point);
  }
});
it.each([
  [992, "국자감"],
  [1145, "삼국사기"],
  [1485, "경국대전"],
  [1791, "신해통공"],
  [1896, "독립협회"],
  [1948, "헌법"],
] as const)("locates %i %s in Korean history", (year, q) => {
  const hit = searchEvents(events, q).find((e) => e.year === year)!;
  expect(nearbyEvents(events, year).east).toContain(hit);
  expect(
    hit.sources.every((s) => s.url.startsWith("https://encykorea.aks.ac.kr/")),
  ).toBe(true);
});
it.each([
  [25, "후한"],
  [148, "안세고"],
  [752, "도다이지"],
  [1421, "베이징"],
  [1467, "오닌"],
] as const)("finds %i %s in East Asia", (year, q) => {
  const hit = searchEvents(events, q).find((e) => e.year === year);
  expect(nearbyEvents(events, year).east).toContain(hit);
});
it.each([
  [1810, "부에노스아이레스"],
  [1893, "뉴질랜드"],
  [1955, "반둥"],
  [1957, "가나"],
  [1960, "브라질리아"],
  [1963, "아프리카 통일"],
  [1994, "만델라"],
] as const)("locates %i %s in the correct comparison group", (year, q) => {
  const hit = searchEvents(events, q).find((e) => e.year === year);
  expect(
    nearbyEvents(events, year)[year === 1955 ? "east" : "other"],
  ).toContain(hit);
});
