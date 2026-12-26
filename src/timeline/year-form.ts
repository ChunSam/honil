import { SLIDER_MAX_YEAR, SLIDER_MIN_YEAR } from "../data/epochs";
import {
  formatYear,
  stepYear,
  yearFromEra,
  yearKeyDelta,
  type Era,
} from "./year";

const yearRangeText = `${formatYear(SLIDER_MIN_YEAR)}부터 ${formatYear(SLIDER_MAX_YEAR)}까지 숫자로 입력하세요. 0년은 없어요.`;

export function setupYearForm(
  currentYear: () => number,
  onYear: (year: number) => void,
) {
  const controls = document.querySelector<HTMLElement>(".timeline")!;
  const toggle = controls.querySelector<HTMLButtonElement>(".year-jump")!;
  const form = controls.querySelector<HTMLFormElement>(".year-form")!;
  const era = form.querySelector("select")!;
  const input = form.querySelector("input")!;
  const error = form.querySelector<HTMLElement>(".year-error")!;
  const cancel = form.querySelector<HTMLButtonElement>(".year-cancel")!;

  const keysToggle = controls.querySelector<HTMLButtonElement>(".keys-toggle")!;
  const keys = controls.querySelector<HTMLElement>(".year-keys")!;

  // The shortcut note and the form share the space above the bar, so opening
  // one closes the other. Neither of these moves the focus.
  function setKeys(open: boolean) {
    keys.hidden = !open;
    keysToggle.setAttribute("aria-expanded", String(open));
  }
  function setForm(open: boolean) {
    form.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }

  function setError(text: string) {
    error.textContent = text;
    input.setAttribute("aria-invalid", String(text !== ""));
  }

  function fill(year: number) {
    era.value = year < 0 ? "bce" : "ce";
    input.value = String(Math.abs(year));
    setError("");
  }

  // The typed year, or nothing after pointing out the mistake.
  function readTyped() {
    const year = yearFromEra(input.value, era.value as Era);
    if (year === undefined) {
      setError(yearRangeText);
      input.focus();
      input.select();
    }
    return year;
  }

  // The on-screen keyboard covers the bottom of the page without resizing it,
  // so lift the form to just above whatever part is still visible.
  const view = globalThis.visualViewport;
  let lift = 0;
  function clearKeyboard() {
    if (!view || form.hidden) return;
    const bottom = form.getBoundingClientRect().bottom + lift;
    lift = Math.max(0, bottom + 8 - (view.offsetTop + view.height));
    form.style.setProperty("--lift", `${lift}px`);
  }
  view?.addEventListener("resize", clearKeyboard);
  view?.addEventListener("scroll", clearKeyboard);

  function setOpen(open: boolean) {
    setForm(open);
    if (!open) return toggle.focus();
    setKeys(false);
    fill(currentYear());
    clearKeyboard();
    input.focus();
    input.select();
  }

  setKeys(false);
  keysToggle.onclick = () => {
    setForm(false);
    setKeys(Boolean(keys.hidden));
    // The form may have had the focus, and Safari does not focus clicked buttons.
    keysToggle.focus();
  };
  document.addEventListener(
    "pointerdown",
    ({ target }) => {
      if (
        !keys.hidden &&
        !keys.contains(target as Node) &&
        !keysToggle.contains(target as Node)
      )
        setKeys(false);
    },
    true,
  );
  // Captured first, so this Escape reaches neither the sheet nor the country.
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || event.isComposing || keys.hidden) return;
      setKeys(false);
      if (!(event.target as Element).closest("dialog")) event.stopPropagation();
    },
    true,
  );

  toggle.onclick = () => setOpen(Boolean(form.hidden));
  cancel.onclick = () => setOpen(false);
  input.oninput = era.onchange = () => setError("");
  form.onsubmit = (event) => {
    event.preventDefault();
    const year = readTyped();
    if (year === undefined) return;
    onYear(year);
    setOpen(false);
  };
  input.onkeydown = (event) => {
    // Left and Right move the caret or extend the selection.
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") return;
    const delta = yearKeyDelta(event);
    if (!delta) return;
    event.preventDefault();
    const year = readTyped();
    // The field is refilled by the sync that follows every year change.
    if (year !== undefined) onYear(stepYear(year, delta));
  };
  controls.onkeydown = (event) => {
    if (event.key !== "Escape" || event.isComposing || form.hidden) return;
    // Leave any open panel or sheet alone.
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  };

  // Keeps an open field on the year chosen with any other control.
  return (year: number) => {
    if (!form.hidden) fill(year);
  };
}
