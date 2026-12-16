import { nearbyEvents, type HistoryEvent } from "../data/events";
import { formatYear } from "../timeline/year";
import { sourceList } from "./panel";

function eventItem(
  event: HistoryEvent,
  onSelect: (event: HistoryEvent) => void,
  isCurrent: () => boolean,
  onShowMap: () => void,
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
  // Shown by the stylesheet only on mobile, where the open sheet covers the pin.
  const showMap = document.createElement("button");
  showMap.type = "button";
  showMap.className = "show-map";
  showMap.textContent = "지도 보기";
  showMap.onclick = onShowMap;
  details.append(showMap, summary, place, "출처", sourceList(event.sources));
  button.setAttribute("aria-controls", details.id);
  button.setAttribute("aria-expanded", "false");
  function setExpanded(expanded: boolean) {
    details.hidden = !expanded;
    button.setAttribute("aria-expanded", String(expanded));
  }
  function open() {
    setExpanded(true);
    onSelect(event);
    // The jump may have moved this item into a freshly rendered column.
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "start" });
  }
  button.onclick = () => {
    if (!details.hidden && isCurrent()) setExpanded(false);
    else open();
  };
  item.append(button, details);
  // Closing and reopening the sheet can lose the scroll position.
  function reveal() {
    if (!details.hidden) button.scrollIntoView({ block: "start" });
  }
  // Several items can stay expanded, but only one has the pin on the map.
  function setPinned(pinned: boolean) {
    showMap.hidden = !pinned;
  }
  return { item, open, reveal, setPinned };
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
  const sheetTitle = panel.querySelector("summary")!;
  panel.hidden = false;

  // Only the sheet closes. The pin, the year and the open item stay for a return.
  function showMap() {
    panel.open = false;
    sheetTitle.focus({ preventScroll: true });
  }

  // Reuse visible items so their disclosure state survives changes to the window.
  let current: HistoryEvent | null = null;
  let pin: HistoryEvent | null = null;
  const items = new Map<HistoryEvent, ReturnType<typeof eventItem>>();
  function itemFor(event: HistoryEvent) {
    let item = items.get(event);
    if (!item) {
      item = eventItem(event, onSelect, () => current === event, showMap);
      item.setPinned(event === pin);
      items.set(event, item);
    }
    return item;
  }

  const element = (event: HistoryEvent) => itemFor(event).item;

  let previous: string | undefined;
  function show(year: number, pinned: HistoryEvent | null) {
    pin = pinned;
    for (const [event, item] of items) item.setPinned(event === pin);
    current = pinned?.year === year ? pinned : null;
    const { east, west, other } = nearbyEvents(events, year);
    const key = [...east, ...west, ...other].map((event) => event.id).join(",");
    if (key === previous) return;
    previous = key;
    content.replaceChildren(
      column("동양", east, element),
      column("서양", west, element),
    );
    if (other.length) content.append(column("기타 지역", other, element));
    for (const [event, { item }] of items)
      if (!content.contains(item)) items.delete(event);
  }

  panel.addEventListener("toggle", () => {
    if (panel.open && pin) items.get(pin)?.reveal();
  });

  return {
    show,
    // Unlike a click on the item, this never collapses an open one. Selecting
    // moves the year, and show() then places this same item in a column.
    open: (event: HistoryEvent) => itemFor(event).open(),
  };
}
