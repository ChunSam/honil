import { yearKeyDelta } from "./year";

// These use the same keys themselves. The slider and year field step on their own.
const ownKeys =
  'input, select, textarea, dialog, [contenteditable]:not([contenteditable="false"])';

// Focus on or inside a long panel keeps the vertical keys for scrolling. That
// includes the polity panel, which takes focus on every globe click.
function scrollsNatively(target: Element, key: string) {
  if (key === "ArrowLeft" || key === "ArrowRight") return false;
  const area = target.closest(".events, .theories, .polity");
  return !!area && area.scrollHeight > area.clientHeight;
}

export function setupYearShortcuts(onStep: (delta: number) => void) {
  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented) return;
    const delta = yearKeyDelta(event);
    if (!delta || document.querySelector("dialog[open]")) return;
    const target = event.target as Element;
    if (target.closest(ownKeys) || scrollsNatively(target, event.key)) return;
    event.preventDefault();
    onStep(delta);
  });
}
