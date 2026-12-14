import { SLIDER_MAX_YEAR, SLIDER_MIN_YEAR } from "../data/epochs";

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

export function parseYear(search: string) {
  const raw = new URLSearchParams(search).get("year");
  const year = Number(raw);
  return raw && /^-?\d+$/.test(raw) && year !== 0 && year === clampYear(year)
    ? year
    : 476;
}
