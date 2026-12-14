import { nearbyEvents, type HistoryEvent } from "../data/events";
import { formatYear } from "../timeline/year";
import { sourceList } from "./panel";

function eventItem(event: HistoryEvent) {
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
    details.hidden = !details.hidden;
    button.setAttribute("aria-expanded", String(!details.hidden));
    // Task 5-3 can jump to event.year and its coordinates on expansion.
  };
  item.append(button, details);
  return item;
}

function column(title: string, events: HistoryEvent[]) {
  const section = document.createElement("section");
  const heading = document.createElement("h2");
  heading.textContent = title;
  section.append(heading, ...events.map(eventItem));
  if (!events.length) section.append("이 시기 사건이 없습니다");
  return section;
}

export function setupEvents(events: HistoryEvent[]) {
  const panel = document.querySelector<HTMLDetailsElement>(".events")!;
  const content = panel.querySelector(".event-columns")!;
  const mobile = window.matchMedia("(max-width: 640px)");
  panel.open = !mobile.matches;
  mobile.addEventListener("change", () => {
    panel.open = !mobile.matches;
  });
  panel.hidden = false;

  let previous: string | undefined;
  return (year: number) => {
    const { east, west, other } = nearbyEvents(events, year);
    const key = [...east, ...west, ...other].map((event) => event.id).join(",");
    if (key === previous) return;
    previous = key;
    content.replaceChildren(column("동양", east), column("서양", west));
    if (other.length) content.append(column("기타 지역", other));
  };
}
