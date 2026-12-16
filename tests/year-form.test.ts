import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setupSlider } from "../src/timeline/slider";
import { setupYearForm } from "../src/timeline/year-form";
import { keyEvent, stubDocument } from "./fake-dom";

afterEach(() => vi.unstubAllGlobals());

let document: ReturnType<typeof stubDocument>;
beforeEach(() => {
  document = stubDocument();
});

function setup(year = 476) {
  const controls = document.querySelector(".timeline");
  const toggle = controls.querySelector(".year-jump");
  const form = controls.querySelector(".year-form");
  form.hidden = true;
  const onYear = vi.fn();
  setupYearForm(() => year, onYear);
  const era = form.querySelector("select");
  const input = form.querySelector("input");
  return {
    controls,
    toggle,
    form,
    era,
    input,
    onYear,
    error: form.querySelector(".year-error"),
    submit(text: string, choice: string) {
      input.value = text;
      era.value = choice;
      form.onsubmit!({ preventDefault() {} });
    },
  };
}

test("opens on the current year and era with the field focused", () => {
  const { toggle, form, era, input } = setup(-108);
  toggle.onclick!({});
  expect(form.hidden).toBe(false);
  expect(toggle.attributes.get("aria-expanded")).toBe("true");
  expect([era.value, input.value]).toEqual(["bce", "108"]);
  expect(document.activeElement).toBe(input);
});

test.each([
  ["676", "ce", 676],
  ["1946", "ce", 1946],
  ["1", "bce", -1],
  ["3000", "bce", -3000],
  ["2024", "ce", 2024],
])("submitting %s %s moves there and returns focus", (text, era, year) => {
  const { toggle, form, onYear, submit } = setup();
  toggle.onclick!({});
  submit(text, era);
  expect(onYear.mock.calls).toEqual([[year]]);
  expect(form.hidden).toBe(true);
  expect(document.activeElement).toBe(toggle);
});

test("an invalid year shows an error and changes nothing until corrected", () => {
  const { toggle, form, input, error, onYear, submit } = setup();
  toggle.onclick!({});
  for (const [text, era] of [
    ["0", "ce"],
    ["0", "bce"],
    ["2025", "ce"],
    ["3001", "bce"],
    ["-5", "ce"],
  ]) {
    submit(text, era);
    expect(error.textContent).toContain("기원전 3000년부터 2024년까지");
    expect(input.attributes.get("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(input);
  }
  expect(onYear).not.toHaveBeenCalled();
  expect(form.hidden).toBe(false);
  input.oninput!();
  expect(error.textContent).toBe("");
  expect(input.attributes.get("aria-invalid")).toBe("false");
});

test("Escape and cancel close only the form", () => {
  const { controls, toggle, form, onYear } = setup();
  const idle = keyEvent("Escape");
  controls.onkeydown!(idle);
  expect(idle.stopPropagation).not.toHaveBeenCalled();

  toggle.onclick!({});
  const escape = keyEvent("Escape");
  controls.onkeydown!(escape);
  expect(escape.stopPropagation).toHaveBeenCalledOnce();
  expect(form.hidden).toBe(true);
  expect(document.activeElement).toBe(toggle);

  toggle.onclick!({});
  form.querySelector(".year-cancel").onclick!({});
  expect(form.hidden).toBe(true);
  expect(onYear).not.toHaveBeenCalled();
});

// The real slider and form, wired as in main.ts.
function setupLinked(year: number) {
  const controls = document.querySelector(".timeline");
  const form = controls.querySelector(".year-form");
  form.hidden = true;
  const years: number[] = [];
  let current = year;
  let sync: (year: number) => void = () => {};
  const setYear = setupSlider(year, (next) => {
    current = next;
    years.push(next);
    sync(next);
  });
  sync = setupYearForm(() => current, setYear);
  years.length = 0;
  controls.querySelector(".year-jump").onclick!({});
  const era = form.querySelector("select");
  const input = form.querySelector("input");
  return {
    controls,
    years,
    era,
    input,
    setYear,
    error: form.querySelector(".year-error"),
    shown: () => [era.value, input.value],
    press(key: string, extra: object = {}) {
      const event = { ...keyEvent(key), ...extra };
      input.onkeydown!(event);
      return event;
    },
  };
}

test.each([
  ["ArrowUp", false, 1],
  ["ArrowDown", false, -1],
  ["ArrowUp", true, 10],
  ["ArrowDown", true, -10],
  ["PageUp", false, 100],
  ["PageDown", false, -100],
])(
  "field key %s (shift %s) moves the typed year by %i",
  (key, shiftKey, by) => {
    const { years, input, shown, press } = setupLinked(476);
    input.value = "676";
    expect(press(key, { shiftKey }).preventDefault).toHaveBeenCalledOnce();
    expect(years).toEqual([676 + by]);
    expect(shown()).toEqual(["ce", String(676 + by)]);
    expect(document.activeElement).toBe(input);
  },
);

test("field keys skip year zero and stop at both ends", () => {
  const { years, era, input, shown, press } = setupLinked(1);
  press("ArrowDown");
  expect(shown()).toEqual(["bce", "1"]);
  press("ArrowUp");
  expect(shown()).toEqual(["ce", "1"]);
  input.value = "2020";
  press("PageUp");
  expect(shown()).toEqual(["ce", "2024"]);
  input.value = "2995";
  era.value = "bce";
  press("ArrowDown", { shiftKey: true });
  expect(shown()).toEqual(["bce", "3000"]);
  expect(years).toEqual([-1, 1, 2024, -3000]);
});

test("field keys leave modified, composing, other and invalid input alone", () => {
  const { years, input, error, press } = setupLinked(476);
  for (const extra of [
    { ctrlKey: true },
    { metaKey: true },
    { altKey: true },
    { isComposing: true },
  ])
    expect(press("ArrowUp", extra).preventDefault).not.toHaveBeenCalled();
  // The caret and Shift selection stay native.
  for (const key of ["ArrowLeft", "ArrowRight"])
    for (const shiftKey of [false, true])
      expect(press(key, { shiftKey }).preventDefault).not.toHaveBeenCalled();
  expect(press("Home").preventDefault).not.toHaveBeenCalled();
  expect(error.textContent).toBe("");
  input.value = "0";
  press("ArrowUp");
  expect(input.value).toBe("0");
  expect(error.textContent).not.toBe("");
  expect(years).toEqual([]);
});

test("an open field follows the buttons, slider and event jumps", () => {
  const { controls, input, error, shown, press, setYear } = setupLinked(1);
  input.value = "0";
  press("ArrowUp");
  controls.querySelector(".year-previous").onclick!({});
  expect(shown()).toEqual(["bce", "1"]);
  expect(error.textContent).toBe("");
  controls.querySelector(".year-next").onclick!({});
  expect(shown()).toEqual(["ce", "1"]);
  const slider = controls.querySelector("#year");
  Object.assign(slider, { valueAsNumber: -108 });
  slider.oninput!();
  expect(shown()).toEqual(["bce", "108"]);
  setYear(668);
  expect(shown()).toEqual(["ce", "668"]);
});
