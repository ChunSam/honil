import { nearbyEvents, type HistoryEvent } from "../data/events";
import { formatYear } from "../timeline/year";
import { sourceList } from "./panel";

function eventItem(
  event: HistoryEvent,
  onSelect: (event: HistoryEvent) => void,
  isCurrent: () => boolean,
) {
  const item = document.createElement("div");
  const button = document.createElement("button");
  const year = document.createElement("strong");
  year.textContent = formatYear(event.year);
  button.append(year, " ", event.title_ko);

  const details = document.createElement("div");
  details.className = "evidence";
  details.id = "event-" + event.id;
  details.hidden = true;
  const summary = document.createElement("p");
  summary.textContent = event.summary_ko;
  const place = document.createElement("p");
  place.textContent = "장소: " + event.place_ko;
  details.append(summary, place, "출처", sourceList(event.sources));
  button.setAttribute("aria-controls", details.id);
  button.setAttribute("aria-expanded", "false");
  button.onclick = () => {
    details.hidden = !details.hidden && isCurrent();
    button.setAttribute("aria-expanded", String(!details.hidden));
    if (details.hidden) return;
    onSelect(event);
    // The jump may have moved this item into a freshly rendered column.
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "start" });
  };
  item.append(button, details);
  return item;
}

function column(
  title: string,
  events: HistoryEvent[],
  itemFor: (event: HistoryEvent) => HTMLElement,
) {
  const section = document.createElement("section");
  const heading = document.createElement("h2");
  heading.textContent = title;
  section.append(heading, ...events.map(itemFor));
  if (!events.length) section.append("이 시기 사건이 없습니다");
  return section;
}

export function setupEvents(
  events: HistoryEvent[],
  onSelect: (event: HistoryEvent) => void,
) {
  const panel = document.querySelector<HTMLDetailsElement>(".events")!;
  const content = panel.querySelector(".event-columns")!;
  const mobile = window.matchMedia("(max-width: 640px)");
  panel.open = !mobile.matches;
  mobile.addEventListener("change", () => {
    panel.open = !mobile.matches;
  });
  panel.hidden = false;

  // Reuse visible items so their disclosure state survives changes to the window.
  let current: HistoryEvent | null = null;
  const items = new Map<HistoryEvent, HTMLElement>();
  function itemFor(event: HistoryEvent) {
    let item = items.get(event);
    if (!item) {
      item = eventItem(event, onSelect, () => current === event);
      items.set(event, item);
    }
    return item;
  }

  let previous: string | undefined;
  return (year: number, pinned: HistoryEvent | null) => {
    current = pinned?.year === year ? pinned : null;
    const { east, west, other } = nearbyEvents(events, year);
    const key = [...east, ...west, ...other].map((event) => event.id).join(",");
    if (key === previous) return;
    previous = key;
    content.replaceChildren(
      column("동양", east, itemFor),
      column("서양", west, itemFor),
    );
    if (other.length) content.append(column("기타 지역", other, itemFor));
    for (const [event, item] of items)
      if (!content.contains(item)) items.delete(event);
  };
}
