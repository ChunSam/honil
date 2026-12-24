import type { HistoryEvent } from "../data/events";

// The nearby event panel spans 50 years. Playback must use exact dates.
export function eventStops(
  events: readonly HistoryEvent[],
  selection: "all" | ReadonlySet<string>,
) {
  const stops = new Map<number, HistoryEvent[]>();
  for (const event of events) {
    if (selection !== "all" && !selection.has(event.id)) continue;
    const group = stops.get(event.year) ?? [];
    group.push(event);
    stops.set(event.year, group);
  }
  return stops;
}
