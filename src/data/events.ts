import type { validateEvents } from "../../scripts/events/validate";
import { yearToSlider } from "../timeline/year";

export type HistoryEvent = ReturnType<typeof validateEvents>[number];

export function nearbyEvents(events: readonly HistoryEvent[], year: number) {
  const center = yearToSlider(year);
  // Keep other regions in their own list below the two columns.
  const groups: Record<HistoryEvent["region"], HistoryEvent[]> = {
    east: [],
    west: [],
    other: [],
  };
  for (const event of events) {
    if (Math.abs(yearToSlider(event.year) - center) <= 25)
      groups[event.region].push(event);
  }
  for (const group of Object.values(groups))
    group.sort((a, b) => a.year - b.year);
  return groups;
}
