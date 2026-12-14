import { displayName, type Names } from "../data/names";
import type { PolityFeature } from "../data/loader";
import { selectionInEpoch, spanText } from "./selection";

export function setupPanel(container: HTMLElement, names: Names) {
  const panel = document.querySelector<HTMLElement>(".polity")!;
  const title = panel.querySelector("h2")!;
  const original = panel.querySelector("small")!;
  const lifespan = panel.querySelector(".lifespan")!;
  const border = panel.querySelector(".border")!;
  const absent = panel.querySelector<HTMLElement>("[role=status]")!;
  let selected: PolityFeature["properties"] | null = null;
  let returnFocus = container;

  // Capture focus before the browser moves it on pointer down.
  container.addEventListener(
    "pointerdown",
    () => {
      if (panel.hidden) {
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
    title.textContent = displayName(selected.id, selected.name, names);
    original.textContent =
      selected.originalName ??
      (Object.hasOwn(names, selected.id) ? selected.name : "");
    lifespan.textContent = text.lifespan;
    border.textContent = text.border;
    absent.textContent = present ? "" : "이 연도에는 존재하지 않음";
  }

  function close() {
    if (!selected) return;
    selected = null;
    panel.hidden = true;
    returnFocus.focus();
  }

  return {
    bindClose(onClose: () => void) {
      panel.querySelector("button")!.onclick = onClose;
      window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && selected) onClose();
      });
    },
    select(feature: PolityFeature | null) {
      if (!feature) return close();
      selected = feature.properties;
      render(true);
      panel.hidden = false;
      panel.focus();
    },
    update(features: PolityFeature[]) {
      const selection = selectionInEpoch(
        selected,
        features.map((f) => f.properties),
      );
      if (!selection) return;
      selected = selection.row;
      render(selection.present);
    },
  };
}
