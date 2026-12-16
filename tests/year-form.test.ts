import { afterEach, beforeEach, expect, test, vi } from "vitest";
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
