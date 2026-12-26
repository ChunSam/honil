import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import data from "../data-src/events/events.json";
import type { HistoryEvent } from "../src/data/events";
import { setupEvents, showEventsError } from "../src/panel/events";
import { FakeElement, stubDocument } from "./fake-dom";

let document: ReturnType<typeof stubDocument>;
beforeEach(() => {
  document = stubDocument();
});
afterEach(() => vi.unstubAllGlobals());

const all = data as HistoryEvent[];
const find = (title: string) => all.find((e) => e.title_ko === title)!;
const silla = find("신라의 삼국 통일");
const rome = find("서로마 제국 멸망");
const hanseong = find("고구려의 한성 함락");

function setup(year: number) {
  let current = year;
  const actions = {
    onSelect: vi.fn((event: HistoryEvent) => {
      current = event.year;
      panel.show(current, event);
    }),
    onClear: vi.fn(() => panel.show(current, null)),
    onShowMap: vi.fn(),
    onShowYear: vi.fn(),
  };
  const panel = setupEvents(all, actions);
  panel.show(year, null);
  const root = document.querySelector(".events");
  const detail = root.querySelector(".event-detail");
  const timeline = root.querySelector(".event-timeline");
  const columns = timeline.querySelector(".event-columns");
  const sections = () =>
    columns.children
      .map((c) => (c as FakeElement).children as FakeElement[])
      .filter((parts) => parts.length === 2);
  const rows = () =>
    sections().flatMap(([, list]) =>
      list.children.map(
        (item) => (item as FakeElement).children[0] as FakeElement,
      ),
    );
  return {
    panel,
    actions,
    root,
    detail,
    timeline,
    columns,
    rows,
    regions: () => sections().map(([heading]) => heading.textContent),
    row: (event: HistoryEvent) =>
      rows().find((r) => r.textContent.includes(event.title_ko))!,
    marked: () =>
      rows()
        .filter((r) => r.attributes.get("aria-current") === "true")
        .map((r) => r.textContent),
  };
}

test("476 puts East and West side by side", () => {
  const { columns, regions, timeline, detail } = setup(476);
  expect(detail.hidden).toBe(true);
  expect(columns.dataset.layout).toBe("compare");
  expect(regions()).toEqual(["동양", "서양"]);
  expect(timeline.querySelector("h3").textContent).toBe(
    "같은 시기 동서양 비교",
  );
  expect(timeline.querySelector(".event-range").textContent).toBe(
    "451년 ~ 501년",
  );
});

test("a one-sided period uses one list and says what is missing", () => {
  const { columns, regions } = setup(676);
  expect(columns.dataset.layout).toBe("list");
  expect(regions()).toEqual(["동양"]);
  expect(columns.textContent).toContain("이 시기에 등록된 서양 사건이 없어요.");
});

test("selecting shows one full detail, marks its row and focuses the title", () => {
  const { panel, root, detail, marked, row, actions } = setup(676);
  row(silla).onclick!({});
  expect(detail.hidden).toBe(false);
  expect(detail.querySelector(".event-meta").textContent).toBe("676년 · 동양");
  expect(detail.querySelector("h2").textContent).toBe(silla.title_ko);
  expect(detail.querySelector(".event-place").textContent).toBe(silla.place_ko);
  expect(detail.querySelector(".event-summary").textContent).toBe(
    silla.summary_ko,
  );
  expect(detail.querySelector(".evidence").textContent).toContain(
    silla.sources[0].title,
  );
  expect(document.activeElement).toBe(detail.querySelector("h2"));
  expect(marked()).toEqual(["676년 신라의 삼국 통일"]);

  // Repeating it, as search can, never closes it. Another one replaces it.
  root.scrollTop = 200;
  panel.open(silla);
  expect(detail.hidden).toBe(false);
  expect(root.scrollTop).toBe(0);
  panel.open(rome);
  expect(detail.querySelector("h2").textContent).toBe(rome.title_ko);
  expect(marked()).toEqual(["476년 서로마 제국 멸망"]);
  expect(actions.onSelect.mock.calls).toEqual([[silla], [silla], [rome]]);
});

test("the detail follows the pin, not the year", () => {
  const { panel, detail, marked } = setup(476);
  panel.open(rome);
  panel.show(480, rome);
  expect(detail.hidden).toBe(false);
  expect(marked()).toHaveLength(1);
  panel.show(600, null);
  expect(detail.hidden).toBe(true);
});

test("closing the detail clears the pin and returns focus to its row", () => {
  const { panel, detail, row, marked, actions } = setup(476);
  panel.open(hanseong);
  detail.querySelector(".close").onclick!({});
  expect(actions.onClear).toHaveBeenCalledOnce();
  expect(detail.hidden).toBe(true);
  expect(marked()).toEqual([]);
  expect(document.activeElement).toBe(row(hanseong));
});

test("focus stays on a row while the year moves, then falls back to the panel", () => {
  const { panel, root, row } = setup(476);
  const focused = row(rome);
  focused.focus();
  panel.show(490, null);
  expect(row(rome)).toBe(focused);
  expect(document.activeElement).toBe(focused);
  panel.show(1900, null);
  expect(document.activeElement).toBe(root);
});

test("sheet actions show the map and the same period", () => {
  const { panel, detail, timeline, actions } = setup(476);
  panel.open(rome);
  detail.querySelector(".show-related").onclick!({});
  expect(document.activeElement).toBe(timeline.querySelector("h3"));
  expect(timeline.scrollIntoView).toHaveBeenCalledOnce();
  detail.querySelector(".show-map").onclick!({});
  expect(actions.onShowMap).toHaveBeenCalledOnce();
  expect(actions.onClear).not.toHaveBeenCalled();
});

test("a failed load replaces the loading note", () => {
  showEventsError();
  expect(document.querySelector(".events-note").textContent).toContain(
    "사건을 불러오지 못했어요",
  );
});

test("an event whose country is not drawn yet explains it and offers a year", () => {
  const { panel, detail, actions } = setup(698);
  const balhae = find("발해 건국");
  const note = detail.querySelector(".event-map-note");
  panel.open(balhae);
  expect(note.hidden).toBe(false);
  expect(note.querySelector("p").textContent).toBe(balhae.map_note!.text_ko);
  const button = note.querySelector("button");
  expect(button.textContent).toBe("705년 지도 보기");
  button.onclick!({});
  expect(actions.onShowYear).toHaveBeenCalledWith(705);

  panel.open(silla);
  expect(note.hidden).toBe(true);
});

test("a map note points at the first year the base map draws the country", () => {
  const epochs = JSON.parse(
    readFileSync("public/data/base/epochs.json", "utf8"),
  ) as { start: number; end: number; file: string }[];
  const drawn = (year: number) => {
    const { file } = epochs.find((e) => e.start <= year && year <= e.end)!;
    return readFileSync(`public/data/base/${file}`, "utf8").includes(
      '"Q28322"',
    );
  };
  const { year, map_note } = find("발해 건국");
  expect(drawn(year)).toBe(false);
  expect(drawn(map_note!.year - 1)).toBe(false);
  expect(drawn(map_note!.year)).toBe(true);
});
