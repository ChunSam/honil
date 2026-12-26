import { nearbyEvents, type HistoryEvent } from "../data/events";
import { formatYear, stepYear } from "../timeline/year";
import { sourceList } from "./panel";

const regionNames: Record<HistoryEvent["region"], string> = {
  east: "동양",
  west: "서양",
  other: "기타 지역",
};

export function showEventsError() {
  document.querySelector(".events-note")!.textContent =
    "사건을 불러오지 못했어요. 페이지를 새로 고쳐 주세요.";
}

export function setupEvents(
  events: HistoryEvent[],
  actions: {
    onSelect: (event: HistoryEvent) => void;
    onClear: () => void;
    onShowMap: () => void;
    onShowYear: (year: number) => void;
  },
) {
  const panel = document.querySelector<HTMLElement>(".events")!;
  const detail = panel.querySelector<HTMLElement>(".event-detail")!;
  const meta = detail.querySelector(".event-meta")!;
  const title = detail.querySelector("h2")!;
  const place = detail.querySelector(".event-place")!;
  const summary = detail.querySelector(".event-summary")!;
  const mapNote = detail.querySelector<HTMLElement>(".event-map-note")!;
  const mapNoteText = mapNote.querySelector("p")!;
  const mapNoteButton = mapNote.querySelector("button")!;
  const evidence = detail.querySelector(".evidence")!;
  const timeline = panel.querySelector<HTMLElement>(".event-timeline")!;
  const heading = timeline.querySelector("h3")!;
  const range = timeline.querySelector(".event-range")!;
  const columns = timeline.querySelector<HTMLElement>(".event-columns")!;
  panel.querySelector<HTMLElement>(".events-note")!.hidden = true;
  timeline.hidden = false;

  let pin: HistoryEvent | null = null;
  // Rows survive changes to the window, so focus can stay on one.
  const rows = new Map<HistoryEvent, HTMLButtonElement>();

  function open(event: HistoryEvent) {
    actions.onSelect(event);
    panel.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  function rowFor(event: HistoryEvent) {
    let row = rows.get(event);
    if (!row) {
      row = document.createElement("button");
      row.type = "button";
      const year = document.createElement("strong");
      year.textContent = formatYear(event.year);
      const name = document.createElement("span");
      name.textContent = event.title_ko;
      row.append(year, " ", name);
      row.onclick = () => open(event);
      rows.set(event, row);
    }
    return row;
  }

  function column(region: HistoryEvent["region"], list: HistoryEvent[]) {
    const section = document.createElement("section");
    const name = document.createElement("h4");
    name.textContent = regionNames[region];
    const items = document.createElement("ul");
    for (const event of list) {
      const item = document.createElement("li");
      item.append(rowFor(event));
      items.append(item);
    }
    section.append(name, items);
    return section;
  }

  function showDetail(event: HistoryEvent | null) {
    detail.hidden = !event;
    if (!event) return;
    meta.textContent = `${formatYear(event.year)} · ${regionNames[event.region]}`;
    title.textContent = event.title_ko;
    place.textContent = event.place_ko;
    summary.textContent = event.summary_ko;
    const note = event.map_note;
    mapNote.hidden = !note;
    if (note) {
      mapNoteText.textContent = note.text_ko;
      mapNoteButton.textContent = `${formatYear(note.year)} 지도 보기`;
      mapNoteButton.onclick = () => actions.onShowYear(note.year);
    }
    evidence.replaceChildren("출처", sourceList(event.sources));
  }

  let previous: string | undefined;
  function showTimeline(year: number) {
    range.textContent = `${formatYear(stepYear(year, -25))} ~ ${formatYear(stepYear(year, 25))}`;
    const { east, west, other } = nearbyEvents(events, year);
    const key = [...east, ...west, ...other].map((event) => event.id).join(",");
    if (key === previous) return;
    previous = key;

    const comparing = east.length > 0 && west.length > 0;
    heading.textContent = comparing
      ? "같은 시기 동서양 비교"
      : "전후 25년의 사건";
    columns.dataset.layout = comparing ? "compare" : "list";
    const focused = [...rows].find(
      ([, row]) => row === document.activeElement,
    )?.[0];
    const regions = [
      ["east", east],
      ["west", west],
      ["other", other],
    ] as const;
    // An empty region gets one line of text, never an empty column.
    const missing = regions
      .filter(([region, list]) => region !== "other" && !list.length)
      .map(([region]) => regionNames[region]);
    columns.replaceChildren(
      ...regions
        .filter(([, list]) => list.length)
        .map(([region, list]) => column(region, list)),
    );
    if (missing.length) {
      const note = document.createElement("p");
      note.textContent = `이 시기에 등록된 ${missing.join("·")} 사건이 없어요.`;
      columns.append(note);
    }

    const shown = new Set([...east, ...west, ...other]);
    for (const event of rows.keys()) if (!shown.has(event)) rows.delete(event);
    if (focused) (rows.get(focused) ?? panel).focus({ preventScroll: true });
  }

  function show(year: number, pinned: HistoryEvent | null) {
    if (pinned !== pin) showDetail(pinned);
    pin = pinned;
    showTimeline(year);
    for (const [event, row] of rows)
      row.setAttribute("aria-current", String(event === pin));
  }

  showDetail(null);
  detail.querySelector<HTMLButtonElement>(".close")!.onclick = () => {
    const row = pin && rows.get(pin);
    actions.onClear();
    (row ?? panel).focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest" });
  };
  detail.querySelector<HTMLButtonElement>(".show-map")!.onclick =
    actions.onShowMap;
  detail.querySelector<HTMLButtonElement>(".show-related")!.onclick = () => {
    heading.focus({ preventScroll: true });
    timeline.scrollIntoView({ block: "start" });
  };

  return { show, open };
}
