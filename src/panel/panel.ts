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
) {
  const panel = document.querySelector<HTMLElement>(".polity")!;
  const content = panel.querySelector<HTMLElement>(".polity-content")!;
  const empty = panel.querySelector<HTMLElement>(".polity-empty")!;
  const title = panel.querySelector("h2")!;
  const original = panel.querySelector("small")!;
  const history = panel.querySelector<HTMLElement>(".polity-profile")!;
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
      if (!selected) {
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
    const profile = profileFor(selected.id);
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
    lifespan.textContent = text.lifespan;
    border.textContent = text.border;
    const memberships = present
      ? (selected.parents ?? []).map(({ properties: p }) =>
          displayName(p.id, p.name, names),
        )
      : [];
    renderEvidence(
      evidence,
      selected,
      theories,
      [...new Set(memberships)],
      present ? overlapNotes(selected, names) : [],
    );
    absent.textContent = present
      ? ""
      : "선택한 연도의 지도 자료에는 이 나라가 표시되지 않습니다.";
  }

  function close() {
    if (!selected) return;
    selected = null;
    content.hidden = true;
    empty.hidden = false;
    returnFocus.focus({ preventScroll: true });
    if (document.activeElement !== returnFocus)
      container.focus({ preventScroll: true });
  }

  return {
    bindClose(onClose: () => void) {
      panel.querySelector("button")!.onclick = onClose;
      window.addEventListener("keydown", (event) => {
        // In a sheet, Escape only folds the sheet and keeps the selection.
        if (window.matchMedia(sheetQuery).matches) return;
        // Behind another tab, Escape is not about the country.
        if (event.key === "Escape" && selected && !panel.hidden) onClose();
      });
    },
    // A selection made from a control returns focus there, not to the globe.
    returnTo(element: HTMLElement) {
      returnFocus = element;
    },
    select(feature: PolityFeature | null) {
      if (!feature) return close();
      selected = feature.properties;
      render(true);
      content.hidden = false;
      empty.hidden = true;
      panel.scrollTop = 0;
      panel.focus({ preventScroll: true });
    },
    update(features: PolityFeature[]) {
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
      return selection.present ? selected : undefined;
    },
  };
}
