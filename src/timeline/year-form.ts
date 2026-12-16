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

  function setOpen(open: boolean) {
    form.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (!open) return toggle.focus();
    fill(currentYear());
    input.focus();
    input.select();
  }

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
