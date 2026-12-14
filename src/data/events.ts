import type { validateEvents } from "../../scripts/events/validate";
import { yearToSlider } from "../timeline/year";

export type HistoryEvent = ReturnType<typeof validateEvents>[number];

export function isNearbyEvent(event: HistoryEvent, year: number) {
  return Math.abs(yearToSlider(event.year) - yearToSlider(year)) <= 25;
}

export function nearbyEvents(events: readonly HistoryEvent[], year: number) {
  // Keep other regions in their own list below the two columns.
  const groups: Record<HistoryEvent["region"], HistoryEvent[]> = {
    east: [],
    west: [],
    other: [],
  };
  for (const event of events) {
    if (isNearbyEvent(event, year)) groups[event.region].push(event);
  }
  for (const group of Object.values(groups))
    group.sort((a, b) => a.year - b.year);
  return groups;
}
