import {
  itineraryGroups,
  activeSegments,
  periodLabel,
  stops,
  type Route,
  type Stop,
} from "../data/trade";
import { formatYear } from "../timeline/year";

export function showRoute(
  dialog: HTMLDialogElement,
  route: Route,
  year: number,
  visit: (route: Route, year: number, point?: Stop) => void,
) {
  const heading = dialog.querySelector("h2")!;
  const body = dialog.querySelector("section")!;
  function start(title: string) {
    heading.textContent = title;
    body.replaceChildren();
    dialog.querySelector("div")!.scrollTop = 0;
    heading.tabIndex = -1;
    if (!dialog.open) dialog.showModal();
    heading.focus();
  }
  function text(value: string) {
    const p = document.createElement("p");
    p.textContent = value;
    body.append(p);
  }
  function action(label: string, run: () => void) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.onclick = run;
    body.append(button);
  }
  function source(label: string, url: string) {
    const a = document.createElement("a");
    a.textContent = label + " ↗";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    body.append(a);
  }
  function overview() {
    start(route.ko);
    const active = activeSegments(route.segments, year);
    text(
      formatYear(year) +
        (active.length
          ? " · 표시 기간"
          : " · 이 연도에는 표시할 기록이 없습니다."),
    );
    text(route.note);
    text(route.dating);
    source("교역 배경", route.source);
    for (const { first: s, ids } of itineraryGroups(route)) {
      const points = ids.map((id) => stops.get(id)!);
      const period = periodLabel(s);
      const mode = s.mode === "land" ? "육로" : "해로";
      const group = document.createElement("h3");
      group.textContent = mode + " · " + period;
      body.append(group);
      text(
        s.evidence === "corridor"
          ? "일부 경유지만 알려져 있어 대략적인 위치를 표시합니다. 이동 방향과 세부 경로는 알 수 없습니다."
          : "출항지와 목적지를 표시합니다. 실제 항로는 알 수 없습니다.",
      );
      const travel = (point?: Stop) => {
        dialog.close();
        visit(route, active.includes(s) ? year : s.periods[0].from, point);
      };
      const jump = active.includes(s)
        ? "지도에서 보기"
        : s.periods.length
          ? formatYear(s.periods[0].from) + " 지도로 이동"
          : "";
      for (const [i, point] of points.entries()) {
        const role =
          s.direction === "intended" ? (i ? "목적지" : "출항지") : "경유지";
        action(role + " · " + point.ko, () => {
          start(route.ko + " · " + point.ko);
          text(mode + " · " + period + " · " + role);
          text(point.note);
          source("현대 위치 참고", point.source);
          source("교역 기록", s.source);
          if (jump) action(point.ko + " · " + jump, () => travel(point));
          action("← " + route.ko + " 설명으로", overview);
        });
      }
      source("구간 근거", s.source);
      if (jump) action(jump, () => travel());
    }
  }
  overview();
}
