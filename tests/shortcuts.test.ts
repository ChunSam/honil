import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setupYearShortcuts } from "../src/timeline/shortcuts";
import { keyEvent } from "./fake-dom";

const onStep = vi.fn();
let listener: (event: unknown) => void;
let modal: object | null;

beforeEach(() => {
  onStep.mockClear();
  modal = null;
  vi.stubGlobal("window", {
    addEventListener: (_: string, f: typeof listener) => (listener = f),
  });
  vi.stubGlobal("document", {
    querySelector: (selector: string) =>
      selector === "dialog[open]" ? modal : null,
  });
  setupYearShortcuts(onStep);
});
afterEach(() => vi.unstubAllGlobals());

type Fake = {
  closest: (selector: string) => unknown;
  matches: (selector: string) => boolean;
  scrollHeight: number;
  clientHeight: number;
};

// Matches simple selectors by name, for itself and then its ancestors.
function element(name: string, parent?: Fake, overflowing = false): Fake {
  const self: Fake = {
    matches: (selector) => selector.split(", ").includes(name),
    closest: (selector) =>
      self.matches(selector) ? self : (parent?.closest(selector) ?? null),
    scrollHeight: overflowing ? 900 : 300,
    clientHeight: 300,
  };
  return self;
}

function press(target: Fake, key = "ArrowUp", extra: object = {}) {
  const event = { ...keyEvent(key), target, ...extra };
  listener(event);
  return event;
}

test.each([
  ["the page after loading", element("body")],
  ["the globe", element("main")],
  ["a timeline button", element("button", element(".timeline"))],
  ["a polity panel with nothing to scroll", element(".polity")],
])("%s steps the year once and stops scrolling", (_, target) => {
  expect(press(target).preventDefault).toHaveBeenCalledOnce();
  press(target, "ArrowLeft", { shiftKey: true });
  press(target, "PageDown");
  expect(onStep.mock.calls).toEqual([[1], [-10], [-100]]);
});

test.each([
  "input",
  "select",
  "textarea",
  '[contenteditable]:not([contenteditable="false"])',
])("%s keeps its own keys", (name) => {
  // A radio inside the theory panel is an input too.
  expect(
    press(element(name, element(".theories"))).preventDefault,
  ).not.toHaveBeenCalled();
  expect(onStep).not.toHaveBeenCalled();
});

test("the open country list blocks shortcuts from its buttons and the page", () => {
  press(element("button", element("dialog")));
  modal = {};
  press(element("body"));
  expect(onStep).not.toHaveBeenCalled();
});

test("handled, modified and composing keys never step again", () => {
  const body = element("body");
  for (const extra of [
    { defaultPrevented: true },
    { ctrlKey: true },
    { metaKey: true },
    { altKey: true },
    { isComposing: true },
  ])
    press(body, "ArrowUp", extra);
  press(body, "Home");
  expect(onStep).not.toHaveBeenCalled();
});

test.each([".events", ".theories", ".polity"])(
  "focus on or inside a long %s scrolls vertically and steps sideways",
  (name) => {
    const panel = element(name, undefined, true);
    for (const target of [panel, element("a", panel)]) {
      for (const key of ["ArrowUp", "ArrowDown", "PageUp", "PageDown"])
        expect(press(target, key).preventDefault).not.toHaveBeenCalled();
      expect(onStep).not.toHaveBeenCalled();
      press(target, "ArrowRight");
      expect(onStep.mock.calls).toEqual([[1]]);
      onStep.mockClear();
    }
    // Nothing to scroll, so the vertical keys are free.
    press(element("a", element(name)), "ArrowDown");
    expect(onStep.mock.calls).toEqual([[-1]]);
  },
);
