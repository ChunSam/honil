import { SLIDER_MAX_YEAR, SLIDER_MIN_YEAR } from "../data/epochs";
import { formatYear, sliderToYear, yearToSlider } from "./year";

export function setupSlider(initial: number, onYear: (year: number) => void) {
  const controls = document.querySelector<HTMLElement>(".timeline")!;
  const slider = controls.querySelector<HTMLInputElement>("#year")!;
  const label = controls.querySelector("output")!;
  const shown = controls.querySelector(".year-jump span")!;
  const previous = controls.querySelector<HTMLButtonElement>(".year-previous")!;
  const next = controls.querySelector<HTMLButtonElement>(".year-next")!;
  slider.min = String(yearToSlider(SLIDER_MIN_YEAR));
  slider.max = String(yearToSlider(SLIDER_MAX_YEAR));

  function update(position: number) {
    const year = sliderToYear(position);
    slider.valueAsNumber = yearToSlider(year);
    label.value = formatYear(year);
    shown.textContent = label.value;
    slider.setAttribute("aria-valuetext", label.value);
    previous.disabled = year === SLIDER_MIN_YEAR;
    next.disabled = year === SLIDER_MAX_YEAR;
    onYear(year);
  }

  slider.oninput = () => update(slider.valueAsNumber);
  previous.onclick = () => update(slider.valueAsNumber - 1);
  next.onclick = () => update(slider.valueAsNumber + 1);
  slider.onkeydown = (event) => {
    const step = event.shiftKey ? 10 : 1;
    const steps: Record<string, number> = {
      ArrowLeft: -step,
      ArrowDown: -step,
      ArrowRight: step,
      ArrowUp: step,
      PageUp: 100,
      PageDown: -100,
    };
    const delta = steps[event.key];
    if (!delta) return;
    event.preventDefault();
    update(slider.valueAsNumber + delta);
  };
  const setYear = (year: number) => update(yearToSlider(year));
  setYear(initial);
  controls.hidden = false;
  return setYear;
}
