import { SLIDER_MAX_YEAR, SLIDER_MIN_YEAR } from "../data/epochs";
import { formatYear, yearFromEra, type Era } from "./year";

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

  function setOpen(open: boolean) {
    form.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (!open) return toggle.focus();
    const year = currentYear();
    era.value = year < 0 ? "bce" : "ce";
    input.value = String(Math.abs(year));
    setError("");
    input.focus();
    input.select();
  }

  toggle.onclick = () => setOpen(Boolean(form.hidden));
  cancel.onclick = () => setOpen(false);
  input.oninput = era.onchange = () => setError("");
  form.onsubmit = (event) => {
    event.preventDefault();
    const year = yearFromEra(input.value, era.value as Era);
    if (year === undefined) {
      setError(yearRangeText);
      input.focus();
      input.select();
      return;
    }
    onYear(year);
    setOpen(false);
  };
  controls.onkeydown = (event) => {
    if (event.key !== "Escape" || form.hidden) return;
    // Leave any open panel or sheet alone.
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  };
}
