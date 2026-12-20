import type { Theory } from "../data/theories";
import { comparisonYears } from "../data/changes";
import {
  playbackYears,
  relationships,
  milestones,
  when,
  type Milestone,
} from "../data/history";
import { profileFor } from "../data/profiles";
import { confidenceText } from "./selection";

export type HistoryAction = "play" | "compare" | "year" | "event" | "capital";
export type Visit = (
  entry: Milestone,
  action: HistoryAction,
  trigger: HTMLElement,
  range?: [number, number],
) => void;
export function chronology(
  box: HTMLElement,
  rows: Milestone[],
  id: string,
  visit: Visit,
  events: Set<string>,
  cities: Set<string>,
  theories: Theory[],
) {
  const profile = profileFor(id);
  const series = milestones(rows, id);
  box.replaceChildren();
  box.hidden = true;
  if (!profile || !series.length) return;
  const title = document.createElement("h3");
  title.textContent = profile.name_ko + " 연표";
  const list = document.createElement("ol");
  for (const r of series) {
    const item = document.createElement("li");
    item.dataset.entry = r.id;
    const date = document.createElement("strong");
    date.textContent = when(r);
    const label = document.createElement("p");
    label.textContent = r.title_ko;
    const evidence = document.createElement("a");
    evidence.href = r.source;
    evidence.target = "_blank";
    evidence.rel = "noopener noreferrer";
    evidence.textContent = "출처";
    evidence.setAttribute(
      "aria-label",
      r.title_ko +
        " 출처 · " +
        profile.sources.find((s) => s.url === r.source)!.title,
    );
    const level = document.createElement("small");
    level.textContent = "확실성 · " + confidenceText(r.confidence);
    item.append(date, label, evidence, level);
    function action(
      name: string,
      kind: HistoryAction,
      range?: [number, number],
    ) {
      const b = document.createElement("button");
      b.textContent = name;
      b.dataset.action = kind;
      b.setAttribute("aria-label", r.title_ko + " · " + name);
      b.onclick = () => visit(r, kind, b, range);
      actions.append(b);
    }
    const actions = document.createElement("div");
    actions.className = "entry-actions";
    if (r.from !== null) action("연도 이동", "year");
    if (r.event && events.has(r.event)) action("사건 보기", "event");
    if (r.capital && cities.has(r.capital)) action("수도 위치", "capital");
    const years = comparisonYears(r.event);
    if (years && r.event && events.has(r.event))
      action(years.join(" ↔ ") + "년 비교", "compare");
    const range = playbackYears(rows, r);
    if (range && events.size)
      action(range.join("–") + "년 재생 준비", "play", range);
    item.append(actions);
    list.append(item);
  }
  box.append(title);
  for (const link of relationships(rows, id, theories)) {
    const block = document.createElement("p");
    block.dataset.relation = link.kind;
    block.textContent = link.label;
    function cite(url: string, text: string) {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = text;
      block.append(" ", a);
    }
    link.evidence.forEach((url, i) =>
      cite(
        url,
        link.evidence.length === 1 ? "출처" : ["고려 출처", "조선 출처"][i],
      ),
    );
    for (const t of link.interpretations) {
      block.append(document.createElement("br"));
      cite(t.sources[0].url, t.name_ko);
    }
    box.append(block);
  }
  box.append(list);
  box.hidden = false;
}
