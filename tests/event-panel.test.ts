import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import data from "../data-src/events/events.json";
import type { HistoryEvent } from "../src/data/events";
import { setupEvents } from "../src/panel/events";
import { setupSheets } from "../src/panel/sheets";
import { FakeElement, stubDocument } from "./fake-dom";

afterEach(() => vi.unstubAllGlobals());

const events = [476, 480, 1950].map((year) => ({
  ...(data[0] as HistoryEvent),
  id: "e" + year,
  year,
  region: "east" as const,
}));

test("a search result opens expanded and focused, and never toggles shut", () => {
  const document = stubDocument();
  const content = document
    .querySelector(".events")
    .querySelector(".event-columns");
  content.replaceChildren();
  const scroll = vi.fn();
  vi.spyOn(document, "createElement").mockImplementation(() =>
    Object.assign(new FakeElement(), { scrollIntoView: scroll }),
  );
  const onSelect = vi.fn((event: HistoryEvent) =>
    panel.show(event.year, event),
  );
  const panel = setupEvents(events, onSelect);
  panel.show(476, null);
  const items = () =>
    (content.children[0] as FakeElement).children.slice(1) as FakeElement[];

  for (let i = 0; i < 2; i++) {
    panel.open(events[2]);
    expect(items()).toHaveLength(1);
    const [button, details] = items()[0].children as FakeElement[];
    expect(details.hidden).toBe(false);
    expect(details.textContent).toContain(events[2].summary_ko);
    expect(details.textContent).toContain(events[2].sources[0].title);
    expect(button.attributes.get("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(button);
    expect(scroll).toHaveBeenCalledTimes(i + 1);
  }
  expect(onSelect.mock.calls).toEqual([[events[2]], [events[2]]]);

  // Clicking the open item itself still closes it.
  const [button, details] = items()[0].children as FakeElement[];
  button.onclick!({});
  expect(details.hidden).toBe(true);
  expect(onSelect).toHaveBeenCalledTimes(2);
});

test.each([true, false])(
  "opening events clears the country, and the theory sheet only on mobile (%s)",
  (mobile) => {
    const document = stubDocument();
    vi.stubGlobal("window", {
      matchMedia: () => ({ matches: mobile, addEventListener() {} }),
      addEventListener() {},
    });
    const panel = document.querySelector(".events");
    const groups = document.querySelector(".theories").querySelector(".groups");
    const clear = vi.fn();
    const sheets = setupSheets(clear);
    groups.hidden = false;
    panel.open = false;
    sheets.openEvents();
    sheets.openEvents();
    expect(panel.open).toBe(true);
    expect(groups.hidden).toBe(mobile);
    expect(clear).toHaveBeenCalled();
  },
);

test("the map action closes only the sheet, and reopening finds the event", () => {
  const document = stubDocument();
  const sheet = document.querySelector(".events");
  const content = sheet.querySelector(".event-columns");
  content.replaceChildren();
  const scrolled: FakeElement[] = [];
  vi.spyOn(document, "createElement").mockImplementation(() => {
    const element = new FakeElement();
    return Object.assign(element, {
      scrollIntoView: () => scrolled.push(element),
    });
  });
  const onSelect = vi.fn((event: HistoryEvent) =>
    panel.show(event.year, event),
  );
  const panel = setupEvents(events, onSelect);
  panel.show(476, null);
  sheet.open = true;
  const toggle = () => sheet.listeners.get("toggle")!({});
  toggle();
  expect(scrolled).toEqual([]);

  panel.open(events[0]);
  const item = (content.children[0] as FakeElement).children[1] as FakeElement;
  const [button, details] = item.children as FakeElement[];
  const map = details.children[0] as FakeElement;
  expect(map.textContent).toBe("지도 보기");
  map.onclick!({});
  expect(sheet.open).toBe(false);
  expect(document.activeElement).toBe(sheet.querySelector("summary"));
  expect(details.hidden).toBe(false);
  // The year and pin change only through this callback.
  expect(onSelect).toHaveBeenCalledOnce();

  // Moving a little in time keeps the pin, so the way back stays too.
  panel.show(477, events[0]);
  scrolled.length = 0;
  toggle();
  expect(scrolled).toEqual([]);
  sheet.open = true;
  toggle();
  expect(scrolled).toEqual([button]);
});

test("the map action is hidden outside the mobile layout", () => {
  const css = readFileSync(
    new URL("../src/style.css", import.meta.url),
    "utf8",
  );
  const [desktop, mobile] = css.split("@media (max-width: 640px)");
  expect(desktop).toMatch(/\.show-map \{\s*display: none;/);
  expect(mobile).toMatch(/\.show-map:not\(\[hidden\]\) \{\s*display: block;/);
});

test("only the pinned item offers the map among expanded neighbors", () => {
  const document = stubDocument();
  const content = document
    .querySelector(".events")
    .querySelector(".event-columns");
  content.replaceChildren();
  vi.spyOn(document, "createElement").mockImplementation(() =>
    Object.assign(new FakeElement(), { scrollIntoView() {} }),
  );
  const panel = setupEvents(events, (event) => panel.show(event.year, event));
  panel.show(476, null);
  // Both events stay in the window, so the columns are never rebuilt.
  const details = () =>
    (content.children[0] as FakeElement).children
      .slice(1)
      .map((item) => (item as FakeElement).children[1] as FakeElement);
  const offered = () =>
    details().map((d) => !(d.children[0] as FakeElement).hidden);
  expect(offered()).toEqual([false, false]);

  panel.open(events[0]);
  expect(offered()).toEqual([true, false]);
  panel.open(events[1]);
  expect(details().map((d) => d.hidden)).toEqual([false, false]);
  expect(offered()).toEqual([false, true]);
  panel.open(events[0]);
  expect(offered()).toEqual([true, false]);

  panel.show(478, events[0]);
  expect(offered()).toEqual([true, false]);
  panel.show(478, null);
  expect(offered()).toEqual([false, false]);
});
