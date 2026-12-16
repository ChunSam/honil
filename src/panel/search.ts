import { routeLocations } from "../data/trade";
import { landforms } from "../data/landforms";
import type { Geography } from "../data/geography";
import type { Names } from "../data/names";
import { formatYear } from "../timeline/year";

import type { HistoryEvent } from "../data/events";

// Spacing in Korean names varies, and macOS can supply decomposed Hangul.
function squash(text: string) {
  return text.normalize("NFC").replace(/\s+/g, "").toLowerCase();
}

// Lower is better; undefined means no match. Years match from their first digit
// only, so "47" finds 476 but not 1947.
export function matchRank(
  query: string,
  [title, ...others]: string[],
  years: string[] = [],
) {
  const text = squash(query);
  if (!text) return 0;
  const main = squash(title);
  const fields = [main, ...others.map(squash)];
  const matches = (word: string) =>
    fields.some((f) => f.includes(word)) ||
    years.some((y) => y.startsWith(word));

  if (main === text || years.some((y) => y === text || y === text + "년"))
    return 0;
  if (main.startsWith(text)) return 1;
  if (matches(text)) return 2;
  // Words can come from different fields, such as a year and a place.
  const words = query.trim().split(/\s+/).map(squash);
  if (words.every(matches)) return 3;
}

export function rankMatches<T>(
  rows: readonly T[],
  rank: (row: T) => number | undefined,
) {
  return rows
    .flatMap((row) => {
      const value = rank(row);
      return value === undefined ? [] : [{ row, value }];
    })
    .sort((a, b) => a.value - b.value)
    .map(({ row }) => row);
}

function yearForms(year: number) {
  const digits = Math.abs(year) + "년";
  return year < 0
    ? [digits, "기원전" + digits, "-" + digits]
    : [digits, "서기" + digits];
}

export function searchEvents(events: readonly HistoryEvent[], query: string) {
  const sorted = [...events].sort((a, b) => a.year - b.year);
  return rankMatches(sorted, (e) =>
    matchRank(query, [e.title_ko, e.place_ko], yearForms(e.year)),
  );
}

export function searchGeography(data: Geography, query: string, names: Names) {
  const rows = [
    ...data.cities,
    ...data.rivers,
    ...landforms,
    ...routeLocations,
  ].map((location) => {
    const roles = data.dates.roles.filter((r) => r.place === location.id);
    const periods = data.dates.names.filter((n) => n.place === location.id);
    const kind =
      "kind" in location
        ? location.kind
        : "lines" in location
          ? "하천"
          : "도시";
    const detail = [
      kind,
      location.region,
      ...periods.map(
        (n) => n.ko + " " + formatYear(n.from) + "~" + formatYear(n.to),
      ),
      ...roles.map((r) => (names[r.polity] ?? "백제") + " " + r.role),
    ].join(" · ");
    return { location, detail, roles };
  });
  return rankMatches(rows, (r) =>
    matchRank(query, [r.location.ko, ...r.location.aliases, r.detail]),
  );
}
