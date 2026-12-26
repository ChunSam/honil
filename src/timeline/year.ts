import { SLIDER_MAX_YEAR, SLIDER_MIN_YEAR } from "../data/epochs.ts";

export function formatYear(year: number) {
  return year < 0 ? `기원전 ${-year}년` : `${year}년`;
}

export function clampYear(year: number) {
  return Math.max(SLIDER_MIN_YEAR, Math.min(SLIDER_MAX_YEAR, year));
}

// Position zero represents 1 CE. See docs/data-notes.md.
export function yearToSlider(year: number) {
  return clampYear(year) - (year > 0 ? 1 : 0);
}

export function sliderToYear(position: number) {
  return clampYear(position < 0 ? position : position + 1);
}

export function readYear(raw: string | null) {
  const year = Number(raw);
  if (raw && /^-?\d+$/.test(raw) && year !== 0 && year === clampYear(year))
    return year;
}

export function parseYear(search: string) {
  return readYear(new URLSearchParams(search).get("year")) ?? 476;
}

export type Era = "bce" | "ce";

// The era comes only from the explicit choice, so a typed sign is rejected.
export function yearFromEra(text: string, era: Era) {
  const digits = text.trim();
  if (!/^\d+$/.test(digits)) return;
  return readYear(era === "bce" ? "-" + digits : digits);
}

type YearKey = Pick<
  KeyboardEvent,
  "key" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey" | "isComposing"
>;

// Shared by the slider and the year field. Zero means the key is not a shortcut.
export function yearKeyDelta(event: YearKey) {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey)
    return 0;
  const step = event.shiftKey ? 10 : 1;
  const steps: Record<string, number> = {
    ArrowLeft: -step,
    ArrowDown: -step,
    ArrowRight: step,
    ArrowUp: step,
    PageUp: 100,
    PageDown: -100,
  };
  return steps[event.key] ?? 0;
}

// Counts selectable years, so it skips zero and stops at both ends.
export function stepYear(year: number, delta: number) {
  return sliderToYear(yearToSlider(year) + delta);
}
