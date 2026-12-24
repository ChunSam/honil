import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import { setupHelp } from "../src/panel/help";
import type { PolityFeature } from "../src/data/loader";
import { setupPanel } from "../src/panel/panel";
import { setupSheets } from "../src/panel/sheets";
import { FakeElement, keyEvent, stubDocument } from "./fake-dom";

afterEach(() => vi.unstubAllGlobals());

function setup(isSheet: boolean) {
  const document = stubDocument();
  const media = {
    matches: isSheet,
    change: () => {},
    addEventListener: (_: string, f: () => void) => (media.change = f),
  };
  let keydown!: (event: unknown) => void;
  vi.stubGlobal("window", {
    matchMedia: () => media,
    addEventListener: (_: string, f: typeof keydown) => (keydown = f),
  });
  const side = document.querySelector(".side-panel");
  const reading = new FakeElement();
  const groups = side.querySelector(".groups");
  Object.assign(groups, { querySelectorAll: () => [reading] });
  const clear = vi.fn();
  const sheets = setupSheets(clear);
  const names = ["events", "polity", "theories"];
  const tab = (name: string) => side.querySelector(`#tab-${name}`);
  return {
    document,
    media,
    sheets,
    clear,
    reading,
    groups,
    tab,
    side,
    body: side.querySelector(".panel-body"),
    toggle: side.querySelector(".sheet-toggle"),
    escape: () => keydown(keyEvent("Escape")),
    selected: () =>
      names.filter((n) => tab(n).attributes.get("aria-selected") === "true"),
    visible: () =>
      names.filter((n) => !side.querySelector(`#panel-${n}`).hidden),
    stops: () => names.filter((n) => tab(n).tabIndex === 0),
  };
}

test("tabs show one panel and one tab stop at a time", () => {
  const { sheets, tab, selected, visible, stops, body } = setup(false);
  expect(body.hidden).toBe(false);
  for (const name of ["events", "polity", "theories"] as const) {
    if (name === "theories") tab(name).onclick!({});
    else sheets.open(name);
    expect(selected()).toEqual([name]);
    expect(visible()).toEqual([name]);
    expect(stops()).toEqual([name]);
  }
});

test("arrows on a tab change the tab, while modified and vertical keys pass", () => {
  const { document, tab, selected } = setup(false);
  const press = (name: string, key: string, extra: object = {}) => {
    const event = { ...keyEvent(key), ...extra };
    tab(name).onkeydown!(event);
    return event.preventDefault.mock.calls.length;
  };
  expect(press("events", "ArrowRight")).toBe(1);
  expect(selected()).toEqual(["polity"]);
  expect(document.activeElement).toBe(tab("polity"));
  press("events", "ArrowLeft");
  expect(selected()).toEqual(["theories"]);
  press("theories", "ArrowRight");
  expect(selected()).toEqual(["events"]);
  press("events", "End");
  expect(selected()).toEqual(["theories"]);
  for (const [key, extra] of [
    ["ArrowUp", {}],
    ["PageDown", {}],
    ["ArrowRight", { shiftKey: true }],
    ["ArrowRight", { altKey: true }],
  ] as const)
    expect(press("theories", key, extra)).toBe(0);
  expect(selected()).toEqual(["theories"]);
});

test("the sheet starts closed, opens from a tab and returns focus when closed", () => {
  const { document, sheets, tab, body, toggle, visible } = setup(true);
  expect(body.hidden).toBe(true);
  expect(toggle.attributes.get("aria-expanded")).toBe("false");
  tab("theories").onclick!({});
  expect(body.hidden).toBe(false);
  expect(toggle.attributes.get("aria-expanded")).toBe("true");
  sheets.collapse();
  expect(body.hidden).toBe(true);
  expect(document.activeElement).toBe(toggle);
  // Reopening returns to the same text.
  toggle.onclick!({});
  expect(visible()).toEqual(["theories"]);
  expect(body.hidden).toBe(false);
});

test("Escape closes the explanation first, then the sheet", () => {
  const { document, sheets, reading, body, toggle, escape } = setup(true);
  sheets.open("theories");
  reading.open = true;
  reading.querySelector("a").focus();
  escape();
  expect(reading.open).toBe(false);
  expect(body.hidden).toBe(false);
  expect(document.activeElement).toBe(reading.querySelector("summary"));
  escape();
  expect(body.hidden).toBe(true);
  expect(document.activeElement).toBe(toggle);
});

test("the side panel ignores Escape and a closed sheet opens beside the map", () => {
  const { media, sheets, body, escape } = setup(true);
  expect(body.hidden).toBe(true);
  media.matches = false;
  media.change();
  expect(body.hidden).toBe(false);
  escape();
  expect(body.hidden).toBe(false);
  // An open sheet is still open after a turn and back.
  sheets.open("events");
  media.matches = true;
  media.change();
  expect(body.hidden).toBe(false);
});

test("theories show a map label only when the year has a choice", () => {
  const { document, sheets, groups, side, visible } = setup(false);
  const label = document.querySelector(".theory-context");
  const empty = side.querySelector(".theory-empty");
  for (const available of [true, false]) {
    sheets.setTheoryAvailability(available);
    expect(label.hidden).toBe(!available);
    expect(groups.hidden).toBe(!available);
    expect(empty.hidden).toBe(available);
  }
  label.onclick!({});
  expect(visible()).toEqual(["theories"]);
});

test("a searched event clears the country; closing a country gives the map back", () => {
  const { sheets, clear, visible, body } = setup(true);
  sheets.open("polity");
  sheets.openEvents();
  expect(clear).toHaveBeenCalledOnce();
  // The clearing above must not close the sheet that just opened.
  sheets.closePolity();
  expect(visible()).toEqual(["events"]);
  expect(body.hidden).toBe(false);
  sheets.open("polity");
  sheets.closePolity();
  expect(visible()).toEqual(["events"]);
  expect(body.hidden).toBe(true);
});

test("Escape in the help dialog does not reach the sheet", () => {
  const document = stubDocument();
  const dialog = document.querySelector(".help");
  setupHelp();
  document.querySelector(".help-open").onclick!({});
  expect(dialog.open).toBe(true);
  const escape = keyEvent("Escape");
  dialog.onkeydown!(escape);
  expect(escape.stopPropagation).toHaveBeenCalledOnce();
});

test.each([
  ["sheet", true],
  ["side panel", false],
])("Escape with a selected country in the %s", (_, isSheet) => {
  const document = stubDocument();
  const listeners: ((event: unknown) => void)[] = [];
  vi.stubGlobal("window", {
    matchMedia: () => ({ matches: isSheet, addEventListener() {} }),
    addEventListener: (_: string, f: (event: unknown) => void) =>
      listeners.push(f),
  });
  const body = document
    .querySelector(".side-panel")
    .querySelector(".panel-body");
  // The same order as in main.ts.
  const panel = setupPanel(new FakeElement() as unknown as HTMLElement, {}, []);
  const sheets = setupSheets(() => {});
  const onClose = vi.fn(() => {
    panel.select(null);
    sheets.closePolity();
  });
  panel.bindClose(onClose);
  sheets.open("polity");
  document.querySelector(".polity").hidden = false;
  panel.select({
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [] },
    properties: { id: "silla", name: "Silla", source: "cliopatria" },
  } as unknown as PolityFeature);
  const escape = () => listeners.forEach((f) => f(keyEvent("Escape")));

  escape();
  expect(onClose).toHaveBeenCalledTimes(isSheet ? 0 : 1);
  expect(body.hidden).toBe(isSheet);
  // Already folded: still nothing to clear.
  escape();
  expect(onClose).toHaveBeenCalledTimes(isSheet ? 0 : 1);
  if (isSheet) {
    const content = document
      .querySelector(".polity")
      .querySelector(".polity-content");
    expect(content.hidden).toBe(false);
  }
});

test("the event pin shows only with the events tab, even when folded", () => {
  const { document, sheets } = setup(true);
  const tab = () => document.querySelector(".app").dataset.tab;
  expect(tab()).toBe("events");
  for (const name of ["theories", "polity"] as const) {
    sheets.open(name);
    expect(tab()).toBe(name);
    sheets.collapse();
    expect(tab()).toBe(name);
    sheets.open("events");
    sheets.collapse();
    expect(tab()).toBe("events");
  }
  const css = readFileSync(
    new URL("../src/style.css", import.meta.url),
    "utf8",
  );
  expect(css).toMatch(
    /\.app:not\(\[data-tab="events"\]\) \.event-pin \{\s*visibility: hidden;/,
  );
});

test("the desktop handle preserves the active tab and restores details on demand", () => {
  const { document, side, sheets, selected, clear } = setup(false);
  const handle = document.querySelector(".sidebar-toggle");
  expect(handle.attributes.get("aria-expanded")).toBe("true");
  sheets.open("theories");
  handle.onclick!({});
  expect(side.hidden).toBe(true);
  expect(handle.attributes.get("aria-expanded")).toBe("false");
  expect(handle.attributes.get("aria-label")).toBe("사이드바 펼치기");
  handle.onclick!({});
  expect(side.hidden).toBe(false);
  expect(selected()).toEqual(["theories"]);
  expect(clear).not.toHaveBeenCalled();
  handle.onclick!({});
  sheets.open("polity");
  expect(side.hidden).toBe(false);
  handle.onclick!({});
  sheets.openEvents();
  expect(side.hidden).toBe(false);
  expect(selected()).toEqual(["events"]);
});

test("desktop and mobile remember their own collapsed state", () => {
  const { document, side, media, body, toggle } = setup(false);
  const handle = document.querySelector(".sidebar-toggle");
  handle.onclick!({});
  media.matches = true;
  media.change();
  expect(handle.hidden).toBe(true);
  expect(side.hidden).toBe(false);
  expect(body.hidden).toBe(true);
  toggle.onclick!({});
  media.matches = false;
  media.change();
  expect(handle.hidden).toBe(false);
  expect(side.hidden).toBe(true);
  media.matches = true;
  media.change();
  expect(body.hidden).toBe(false);
});
test("a gap clears the previous border and its sources until the country returns", () => {
  const doc = stubDocument();
  const panel = setupPanel(new FakeElement() as unknown as HTMLElement, {}, []);
  const box = doc.querySelector(".polity");
  const feature = {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [] },
    properties: {
      id: "Q28179",
      name: "Joseon",
      source: "cliopatria",
      from: 1640,
      to: 1859,
      polityFrom: 1395,
      polityTo: 1897,
    },
  } as unknown as PolityFeature;
  panel.select(feature);
  const border = box.querySelector(".border"),
    evidence = box.querySelector(".evidence");
  expect(border.textContent).toContain("1640년");
  expect(evidence.textContent).toContain("Cliopatria");
  panel.update([]);
  expect(box.querySelector("[role=status]").textContent).toContain("표시되지");
  expect(box.querySelector(".polity-profile").textContent).toContain("조선");
  expect(border.textContent).toBe("");
  expect(evidence.textContent).toBe("");
  panel.update([feature]);
  expect(border.textContent).toContain("1640년");
  expect(evidence.textContent).toContain("Cliopatria");
  expect(box.querySelector("[role=status]").textContent).toBe("");
});
