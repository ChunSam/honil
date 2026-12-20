import { historyCamera } from "../globe/camera";
import type { HistoryEvent } from "./events";
const pilots = [
  {
    from: 475,
    year: 475,
    id: "fall-of-hanseong",
    ids: () => ["Q28370", "Q28428"],
  },
  {
    from: 1391,
    year: 1392,
    id: "founding-of-joseon",
    ids: (year: number) => [year === 1391 ? "Q28208" : "Q28179"],
  },
];
export function documentedChange(
  years: number[],
  events: HistoryEvent[],
  compatible: boolean,
) {
  if (!compatible || years.length !== 2) return;
  const pilot = pilots.find(
    (p) => p.from === Math.min(...years) && p.from + 1 === Math.max(...years),
  );
  if (!pilot) return;
  const event = events.find((e) => e.id === pilot.id && e.year === pilot.year);
  if (event?.sources.some((s) => s.url.startsWith("https://")))
    return { ...pilot, event };
}

// History shortcuts should frame the cited place even when opened from another continent.
export function historyComparisonCamera(
  years: number[],
  events: HistoryEvent[],
) {
  const change = documentedChange(years, events, true);
  return change ? historyCamera(change.event) : null;
}

// Outline every fragment and suppress the comparison if a required polity is missing.
export function comparisonFeatures<
  T extends { properties: { id: string; group?: unknown } },
>(ids: string[], rows: T[]) {
  const parts = ids.map((id) =>
    rows.filter((f) => f.properties.id === id && !f.properties.group),
  );
  if (parts.every((group) => group.length)) return parts.flat();
}

export function comparisonYears(event?: string): [number, number] | undefined {
  const pilot = pilots.find((p) => p.id === event);
  if (pilot) return [pilot.from, pilot.from + 1];
}
