import { effectiveTheory, type Theory } from "../data/theories";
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

export function setupTheories(
  choices: ReadonlyMap<string, string>,
  onChange: (theory: Theory) => void,
) {
  const panel = document.querySelector<HTMLElement>(".theories")!;
  const content = panel.querySelector(".groups")!;

  function fieldset(group: Theory[]) {
    const selected = effectiveTheory(group, choices);
    const field = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = selected.group_name_ko;
    field.append(legend);
    const info = document.createElement("div");
    info.className = "evidence";
    info.setAttribute("aria-live", "polite");
    info.replaceChildren(...evidence(selected));

    for (const theory of group) {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = theory.group;
      radio.checked = theory === selected;
      radio.onchange = () => {
        info.replaceChildren(...evidence(theory));
        onChange(theory);
      };
      label.append(
        radio,
        theory.name_ko +
          (theory.default && !theory.name_ko.endsWith(" (교과서)")
            ? " (교과서)"
            : ""),
      );
      field.append(label);
    }
    field.append(info);
    return field;
  }

  let previous: Theory[][] = [];
  return (groups: Theory[][]) => {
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
