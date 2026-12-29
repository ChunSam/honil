import { peninsulaRules } from "../data/peninsula.ts";
import { omissionNote } from "../data/display-omissions";
import { scatteredNote } from "../data/scattered";
import { fragmentNotes } from "../data/source-fragments";
import { groupNotes } from "../data/island-groups";
import {
  easternNotes,
  romanNotes,
  romanCoastSource,
} from "../data/roman-islands";
import { displayCutNote } from "../data/display-cuts";
import { historyFeature } from "../data/history";
import { chronology, type Visit } from "./chronology";
import type { Milestone } from "../data/history";
import { profileFor, profileDates } from "../data/profiles";
import type { Theory } from "../data/theories";
import { displayName, type Names } from "../data/names";
import { sheetQuery } from "./layout";
import type { PolityFeature } from "../data/loader";
import {
  confidenceText,
  membershipText,
  overlapNotes,
  sourceUrl,
  selectionInEpoch,
  spanText,
} from "./selection";

function sourceLink(title: string, url: string) {
  const href = sourceUrl(url);
  if (!href) return document.createTextNode(title);
  const link = document.createElement("a");
  link.textContent = title;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function renderEvidence(
  container: Element,
  row: PolityFeature["properties"],
  theories: Theory[],
  memberships: string[],
  notes: string[],
) {
  container.replaceChildren();
  function paragraph(text: string) {
    const p = document.createElement("p");
    p.textContent = text;
    container.append(p);
    return p;
  }
  for (const label of memberships) paragraph(membershipText(label));
  for (const note of notes) paragraph(note);
  const omission = omissionNote(row);
  if (omission)
    paragraph(omission.note_ko + " ").append(
      sourceLink(
        omission.rings ? "싱벨리르 국립공원" : "대만 교육부",
        omission.source,
      ),
      " ",
      sourceLink(
        omission.rings ? "라루스" : "국사편찬위원회",
        omission.additional,
      ),
    );
  for (const { note_ko, sources = [] } of fragmentNotes(row))
    if (note_ko)
      paragraph(note_ko + " ").append(
        ...sources.flatMap(({ title, url }, i) => [
          i ? " · " : "",
          sourceLink(title, url),
        ]),
      );
  const scattered = scatteredNote(row);
  if (scattered) paragraph(scattered);
  const cut = displayCutNote(row);
  if (cut) paragraph(cut);
  for (const peninsula of peninsulaRules(row))
    paragraph(
      ("west" in peninsula
        ? "이베리아반도 동남부는 "
        : "east" in peninsula
          ? "소아시아 서부와 남서부는 "
          : "이탈리아반도 중남부는 ") +
        "현대 해안선을 참고해 표시했습니다. 당시 해안과 실제 지배 범위에는 불확실성이 있습니다. ",
    ).append(
      sourceLink(
        "west" in peninsula
          ? "이베리아반도"
          : "east" in peninsula
            ? "소아시아"
            : "이탈리아반도",
        peninsula.source,
      ),
      " ",
      sourceLink("Natural Earth", romanCoastSource),
    );
  const islands = [...romanNotes(row), ...easternNotes(row)];
  if (islands.length) {
    const line = paragraph(
      "아래 섬들은 현대 해안선을 따라 표시해 당시 지형과 다를 수 있습니다. 각 지역의 실제 지배 범위는 불확실합니다. ",
    );
    for (const rule of islands)
      line.append(sourceLink(rule.name_ko, rule.source), " ");
    line.append(sourceLink("Natural Earth", romanCoastSource));
  }
  const marked = groupNotes(row);
  for (const { note_ko, name_ko, sources } of marked)
    if (note_ko) {
      const line = paragraph(`${name_ko}: ${note_ko} `);
      for (const [i, source] of sources.entries())
        line.append(sourceLink(`출처 ${i + 1}`, source), " ");
      line.append(sourceLink("Natural Earth", romanCoastSource));
    }
  const groups = marked.filter((g) => !g.note_ko);
  if (groups.length) {
    const line = paragraph(
      "아래 군도의 작은 섬들은 자료에서 빠져 있어, 군도 전체의 소속에 맞춰 표시했습니다. 섬마다 사정이 달랐을 수 있습니다. ",
    );
    for (const group of groups)
      for (const [i, source] of group.sources.entries())
        line.append(
          sourceLink(group.name_ko + (i ? ` ${i + 1}` : ""), source),
          " ",
        );
    line.append(sourceLink("Natural Earth", romanCoastSource));
  }
  if (row.source !== "overlay") {
    paragraph("출처: ").append(
      sourceLink(
        "Cliopatria",
        "https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256",
      ),
      " (",
      sourceLink("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"),
      ")",
    );
    return;
  }
  const theory = theories.find((t) => t.id === row.theory);
  if (theory) paragraph("학설: " + theory.name_ko);
  if (row.note_ko) paragraph(row.note_ko);
  const confidence = paragraph("확실성: " + confidenceText(row.confidence!));
  if (import.meta.env.DEV && row.reviewed === false) {
    const badge = document.createElement("span");
    badge.className = "unreviewed";
    badge.textContent = "검토 전";
    confidence.append(" ", badge);
  }
  if (row.unsupportedShare && row.unsupportedShare > 0)
    paragraph(
      `${row.clipOnly ? "제외 구역의 " : ""}근거 없는 경계 비율: ${Math.round(row.unsupportedShare * 100)}%`,
    );
  paragraph("출처");
  container.append(sourceList(row.sources ?? []));
}

export function sourceList(
  sources: { title: string; url: string; license?: string }[],
) {
  const list = document.createElement("ul");
  for (const { title, url, license } of sources) {
    const item = document.createElement("li");
    item.append(sourceLink(title, url));
    if (license) {
      const small = document.createElement("small");
      small.textContent = license;
      item.append(" ", small);
    }
    list.append(item);
  }
  return list;
}

export function setupPanel(
  container: HTMLElement,
  names: Names,
  theories: Theory[],
  visit: Visit = () => {},
) {
  const panel = document.querySelector<HTMLElement>(".polity")!;
  const content = panel.querySelector<HTMLElement>(".polity-content")!;
  const empty = panel.querySelector<HTMLElement>(".polity-empty")!;
  const title = panel.querySelector("h2")!;
  const original = panel.querySelector("small")!;
  const history = panel.querySelector<HTMLElement>(".polity-profile")!;
  const timeline = panel.querySelector<HTMLElement>(".chronology")!;
  let rows: Milestone[] = [];
  let cities = new Set<string>(),
    events = new Set<string>();
  let only: string | undefined;
  let currentFeatures: PolityFeature[] = [];
  function drawHistory(id: string) {
    if (timeline.dataset.id === id) return;
    chronology(timeline, rows, id, visit, events, cities, theories);
    timeline.dataset.id = id;
  }
  const lifespan = panel.querySelector(".lifespan")!;
  const border = panel.querySelector(".border")!;
  const evidence = panel.querySelector(".evidence")!;
  const absent = panel.querySelector<HTMLElement>("[role=status]")!;
  let selected: PolityFeature["properties"] | null = null;
  let returnFocus = container;

  // Capture focus before the browser moves it on pointer down.
  container.addEventListener(
    "pointerdown",
    () => {
      if (!selected && !only) {
        const active = document.activeElement;
        returnFocus =
          active instanceof HTMLElement && active !== document.body
            ? active
            : container;
      }
    },
    true,
  );

  function render(present: boolean) {
    if (!selected) return;
    const text = spanText(selected);
    // Until every polity has a Korean name, fall back to the source name and
    // show the source name under a Korean one so reviewers can cross-check.
    title.textContent = selected.relabel
      ? selected.name
      : displayName(selected.id, selected.name, names);
    original.textContent =
      selected.originalName ??
      (Object.hasOwn(names, selected.id) ? selected.name : "");
    renderProfile(selected.id);
    renderMap(present, text);
  }
  function renderProfile(id: string) {
    const profile = profileFor(id);
    drawHistory(id);
    history.hidden = !profile;
    if (profile && history.dataset.id !== profile.id) {
      history.dataset.id = profile.id;
      const dates = document.createElement("h3");
      dates.textContent = profile.name_ko + " · " + profileDates(profile);
      const account = document.createElement("p");
      account.textContent = profile.summary;
      const capital = document.createElement("p");
      capital.textContent = "수도 · " + profile.capital;
      const details = document.createElement("details");
      const label = document.createElement("summary");
      label.textContent = "역사 설명 출처 (" + profile.sources.length + ")";
      details.append(label, sourceList(profile.sources));
      history.replaceChildren(dates, account, capital, details);
    }
  }
  function renderMap(present: boolean, text: ReturnType<typeof spanText>) {
    if (!selected) return;
    lifespan.textContent = text.lifespan;
    if (!present) {
      clearBoundary();
      return;
    }
    absent.textContent = "";
    border.textContent = text.border;
    const memberships = (selected.parents ?? []).map(({ properties: p }) =>
      displayName(p.id, p.name, names),
    );
    renderEvidence(
      evidence,
      selected,
      theories,
      [...new Set(memberships)],
      overlapNotes(selected, names),
    );
  }

  function clearBoundary() {
    border.textContent = "";
    evidence.replaceChildren();
    absent.textContent =
      "선택한 연도의 지도 자료에는 이 나라가 표시되지 않습니다.";
  }

  function close() {
    if (!selected && !only) return;
    only = undefined;
    selected = null;
    content.hidden = true;
    empty.hidden = false;
    returnFocus.focus({ preventScroll: true });
    if (document.activeElement !== returnFocus)
      container.focus({ preventScroll: true });
  }

  return {
    setHistories(data: Milestone[], eventIds: string[], cityIds: string[]) {
      cities = new Set(cityIds);
      events = new Set(eventIds);
      rows = data;
      delete timeline.dataset.id;
      if (selected) drawHistory(selected.id);
      else if (only) drawHistory(only);
    },
    openHistory(id: string) {
      only = id;
      selected = null;
      empty.hidden = true;
      this.update(currentFeatures);
      panel.scrollTop = 0;
      panel.focus({ preventScroll: true });
    },
    current: () => only ?? selected,
    suspend() {
      content.hidden = true;
    },
    restore(row: typeof selected | string) {
      only = typeof row === "string" ? row : undefined;
      selected = typeof row === "string" ? null : row;
      content.hidden = true;
      empty.hidden = !!row;
    },
    bindClose(onClose: () => void) {
      panel.querySelector("button")!.onclick = onClose;
      window.addEventListener("keydown", (event) => {
        // In a sheet, Escape only folds the sheet and keeps the selection.
        if (window.matchMedia(sheetQuery).matches) return;
        // Behind another tab, Escape is not about the country.
        if (event.key === "Escape" && (selected || only) && !panel.hidden)
          onClose();
      });
    },
    // A selection made from a control returns focus there, not to the globe.
    returnTo(element: HTMLElement) {
      returnFocus = element;
    },
    select(feature: PolityFeature | null) {
      if (!feature) return close();
      only = undefined;
      selected = feature.properties;
      render(true);
      content.hidden = false;
      empty.hidden = true;
      panel.scrollTop = 0;
      panel.focus({ preventScroll: true });
    },
    update(features: PolityFeature[]) {
      currentFeatures = features;
      if (only) {
        const hit = historyFeature(only, features);
        if (hit) {
          selected = hit.properties;
          only = undefined;
        } else {
          title.textContent = profileFor(only)!.name_ko;
          original.textContent = lifespan.textContent = "";
          clearBoundary();
          renderProfile(only);
          content.hidden = false;
          return;
        }
      }
      const selection = selectionInEpoch(
        selected,
        [
          ...features,
          ...new Set(features.flatMap((f) => f.properties.parents ?? [])),
        ].map((f) => f.properties),
      );
      if (!selection) return;
      selected = selection.row;
      render(selection.present);
      content.hidden = false;
      return selection.present ? selected : undefined;
    },
  };
}
