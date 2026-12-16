import { effectiveTheory, type Theory } from "../data/theories";
import { sheetQuery } from "./layout";
import { sourceList } from "./panel";

function evidence(theory: Theory) {
  const description = document.createElement("p");
  description.textContent = theory.description_ko;
  const sources = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "출처 (" + theory.sources.length + ")";
  sources.append(summary, sourceList(theory.sources));
  return [description, sources];
}

function label(theory: Theory) {
  return (
    theory.name_ko +
    (theory.default && !theory.name_ko.endsWith(" (교과서)") ? " (교과서)" : "")
  );
}

export function setupTheories(
  choices: ReadonlyMap<string, string>,
  onChange: (theory: Theory) => void,
) {
  const panel = document.querySelector<HTMLElement>(".theories")!;
  const content = panel.querySelector(".groups")!;
  const context = document.querySelector(".theory-context-text")!;

  // Names the theory drawn on the map, whichever tab is open.
  function showContext(groups: Theory[][]) {
    context.textContent = groups
      .map((group) => {
        const theory = effectiveTheory(group, choices);
        return `${theory.group_name_ko} · ${label(theory)}`;
      })
      .join(" / ");
  }

  function fieldset(group: Theory[]) {
    const selected = effectiveTheory(group, choices);
    const field = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = selected.group_name_ko;
    field.append(legend);
    // A sheet has little room, so there the text starts closed below the choices.
    // Switching choices replaces only the text, so reading stays open or closed.
    const reading = document.createElement("details");
    reading.className = "theory-reading";
    reading.open = !window.matchMedia(sheetQuery).matches;
    const readingTitle = document.createElement("summary");
    readingTitle.textContent = "설명과 출처";
    const info = document.createElement("div");
    info.className = "evidence";
    info.setAttribute("aria-live", "polite");
    info.replaceChildren(...evidence(selected));

    for (const theory of group) {
      const option = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = theory.group;
      radio.checked = theory === selected;
      radio.onchange = () => {
        info.replaceChildren(...evidence(theory));
        onChange(theory);
      };
      option.append(radio, label(theory));
      field.append(option);
    }
    reading.append(readingTitle, info);
    field.append(reading);
    return field;
  }

  let previous: Theory[][] = [];
  return (groups: Theory[][]) => {
    showContext(groups);
    if (
      groups.length === previous.length &&
      groups.every(
        (g, i) =>
          g.length === previous[i].length &&
          g.every((t, j) => t === previous[i][j]),
      )
    )
      return;
    previous = groups;
    content.replaceChildren(...groups.map(fieldset));
  };
}
