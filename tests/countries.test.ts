import { afterEach, beforeEach, expect, test, vi } from "vitest";
import data from "../data-src/events/events.json";
import type { HistoryEvent } from "../src/data/events";
import type { PolityFeature } from "../src/data/loader";
import { featureCenter } from "../src/globe/camera";
import { filterCountries, listCountries } from "../src/panel/countries";
import { searchEvents } from "../src/panel/search";
import { setupPicker } from "../src/panel/picker";
import { setupTip } from "../src/panel/tip";
import { createEpochSwitcher } from "../src/timeline/switcher";
import { FakeElement, keyEvent, stubDocument } from "./fake-dom";

afterEach(() => vi.unstubAllGlobals());

let document: ReturnType<typeof stubDocument>;
beforeEach(() => {
  document = stubDocument();
});

function polity(id: string, name: string, extra: object = {}) {
  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [] },
    properties: { id, name, ...extra },
  } as unknown as PolityFeature;
}
const names = { silla: "신라", tang: "당", uk: "대영제국" };
const rows = [
  polity("zz", "Zzz"),
  polity("silla", "Silla"),
  polity("uk", "British Empire"),
  polity("uk", "(British Empire)", { group: { members: [] } }),
  polity("joseon", "조선"),
  polity("joseon", "조선"),
  polity("tang", "Tang"),
];

test("lists every drawn row once in Korean order and tells namesakes apart", () => {
  const list = listCountries(rows, names);
  expect(list.map((c) => [c.label, c.detail])).toEqual([
    ["당", "Tang"],
    ["대영제국", "묶음 · (British Empire)"],
    ["대영제국", "British Empire"],
    ["신라", "Silla"],
    ["조선", "영역 1"],
    ["조선", "영역 2"],
    ["Zzz", ""],
  ]);
  expect(new Set(list.map((c) => c.feature))).toEqual(new Set(rows));
});

test("a relabeled row keeps its own name", () => {
  const row = polity("uk", "미군정", { relabel: true, originalName: "USA" });
  expect(listCountries([row], names)[0]).toMatchObject({
    label: "미군정",
    detail: "USA",
  });
});

test("search matches Korean, decomposed Hangul and source names", () => {
  const list = listCountries(rows, names);
  for (const query of ["신라", "신라".normalize("NFD"), " SILL "])
    expect(filterCountries(list, query).map((c) => c.label)).toEqual(["신라"]);
  expect(filterCountries(list, "")).toEqual(list);
  expect(filterCountries(list, "없는 나라")).toEqual([]);
});

// d3-geo expects clockwise outer rings.
const square = (lng: number, lat: number, r: number) => [
  [
    [lng - r, lat - r],
    [lng - r, lat + r],
    [lng + r, lat + r],
    [lng + r, lat - r],
    [lng - r, lat - r],
  ],
];

test("centers on the largest part, not between scattered parts", () => {
  const { lat, lng } = featureCenter({
    type: "MultiPolygon",
    coordinates: [square(10, 50, 1), square(127, 37, 3)],
  });
  expect(lat).toBeCloseTo(37, 0);
  expect(lng).toBeCloseTo(127, 5);
});

type PendingLoad = {
  resolve: (rows: PolityFeature[]) => void;
  reject: (error: Error) => void;
};

function openPicker() {
  const trigger = document.querySelector(".find-country");
  const dialog = document.querySelector(".country-picker");
  trigger.hidden = true;
  const onPick = vi.fn(() => expect(dialog.open).toBe(false));
  const onEvent = vi.fn(() => expect(dialog.open).toBe(false));
  const picker = setupPicker(names, onPick, onEvent, () => -108, vi.fn());
  expect(trigger.hidden).toBe(true);
  picker.update(rows);
  expect(trigger.hidden).toBe(false);
  trigger.onclick!({});
  const search = dialog.querySelector("input");
  const results = dialog.querySelector(".results");
  const buttonsIn = (section: string) =>
    results
      .querySelector(section)
      .querySelector("ul")
      .children.map((li) => (li as FakeElement).children[0] as FakeElement);
  return {
    trigger,
    dialog,
    search,
    results,
    buttons: () => buttonsIn(".country-hits"),
    geoButtons: () => buttonsIn(".geo-hits"),
    eventButtons: () => buttonsIn(".event-hits"),
    status: () => dialog.querySelector("[role=status]").textContent,
    type(text: string) {
      search.value = text;
      search.oninput!();
    },
    onPick,
    onEvent,
    picker,
  };
}

test("picking a filtered country closes the list and names the focus return", () => {
  const { trigger, dialog, search, buttons, onPick } = openPicker();
  expect(dialog.open).toBe(true);
  expect(document.activeElement).toBe(search);
  expect(buttons()).toHaveLength(rows.length);
  search.value = "신라";
  search.oninput!();
  expect(buttons().map((b) => b.textContent)).toEqual(["신라 Silla"]);
  buttons()[0].onclick!({});
  expect(onPick.mock.calls).toEqual([[rows[1], trigger]]);
});

test("the open list survives late layers and keeps Escape to itself", () => {
  const { dialog, search, buttons, picker } = openPicker();
  buttons()[0].focus();
  picker.update(rows.slice(0, 2));
  expect(buttons()).toHaveLength(2);
  expect(document.activeElement).toBe(search);
  picker.setEvents([]);
  search.value = "없는 나라";
  search.oninput!();
  expect(dialog.querySelector("[role=status]").textContent).toContain(
    "찾는 나라나 사건이 없어요",
  );
  const escape = keyEvent("Escape");
  dialog.onkeydown!(escape);
  expect(escape.stopPropagation).toHaveBeenCalledOnce();
});

test("offers no countries from the old epoch while loading or after a failure", async () => {
  const { trigger, dialog, search, buttons, picker } = openPicker();
  const status = dialog.querySelector("[role=status]");
  const requests: PendingLoad[] = [];
  const select = createEpochSwitcher(
    [
      { start: 1, end: 10 },
      { start: 11, end: 20 },
    ],
    ({ start }) =>
      start === 1
        ? Promise.resolve(rows)
        : new Promise<PolityFeature[]>((resolve, reject) =>
            requests.push({ resolve, reject }),
          ),
    picker.update,
    undefined,
    picker.clear,
  );
  await select(1);
  // The neighbor prefetch is the first request.
  expect(requests).toHaveLength(1);
  expect(buttons()).toHaveLength(rows.length);
  buttons()[0].focus();

  const failing = select(11);
  expect(buttons()).toEqual([]);
  expect(document.activeElement).toBe(search);
  expect(status.textContent).toContain("아직 불러오지 못했어요");
  // Repeating the pending key, and reopening the list, must not restore them.
  await select(12);
  dialog.close();
  trigger.onclick!({});
  expect(buttons()).toEqual([]);

  requests[1].reject(Error("offline"));
  await expect(failing).rejects.toThrow("offline");
  expect(buttons()).toEqual([]);

  const retry = select(12);
  expect(buttons()).toEqual([]);
  requests[2].resolve(rows.slice(0, 2));
  await retry;
  expect(buttons()).toHaveLength(2);

  // A settled key keeps its list.
  await select(13);
  expect(buttons()).toHaveLength(2);
});

function historyEvent(
  year: number,
  title_ko: string,
  place_ko: string,
): HistoryEvent {
  const id = `e${year}`;
  return { ...(data[0] as HistoryEvent), id, year, title_ko, place_ko };
}
const fall = historyEvent(476, "서로마 제국 멸망", "라벤나");
const wiman = historyEvent(-108, "고조선 멸망", "왕검성");
const gwiju = historyEvent(1019, "귀주 대첩", "귀주");
const independence = historyEvent(1947, "인도 독립", "델리");
const history = [gwiju, fall, independence, wiman];

test.each([
  ["", [wiman, fall, gwiju, independence]],
  ["서로마제국", [fall]],
  ["서 로마 제국멸망".normalize("NFD"), [fall]],
  ["왕검 성", [wiman]],
  ["멸망", [wiman, fall]],
  ["47", [fall]],
  ["476년", [fall]],
  ["서기 476", [fall]],
  ["10년", []],
  ["기원전108", [wiman]],
  ["기원전 108년", [wiman]],
  ["-108", [wiman]],
  ["서기 108", []],
  ["멸망 476", [fall]],
  ["멸망 1019", []],
])("event search %j covers title, place and year", (query, expected) => {
  expect(searchEvents(history, query)).toEqual(expected);
});

test("typing shows event hits below a few countries, best names first", () => {
  const {
    picker,
    buttons,
    eventButtons,
    geoButtons,
    results,
    type,
    status,
    onPick,
  } = openPicker();
  const many = ["가국", "나국", "다국", "국", "라국"].map((n) => polity(n, n));
  picker.update(many);
  picker.setEvents([historyEvent(918, "고려 건국", "철원"), fall]);
  expect(buttons()).toHaveLength(5);

  type("국");
  const more = results.querySelector(".country-hits").querySelector(".more");
  expect(buttons().map((b) => b.textContent)).toEqual(["국", "가국", "나국"]);
  expect(eventButtons().map((b) => b.textContent)).toEqual([
    "476년 서로마 제국 멸망 라벤나",
    "918년 고려 건국 철원",
  ]);
  expect(more.hidden).toBe(false);
  expect(more.textContent).toBe("나라 5곳 모두 보기");
  // The East China Sea region also matches the query.
  expect(geoButtons().map((b) => b.textContent)).toEqual([
    expect.stringContaining("신안선"),
  ]);
  expect(status()).toBe("나라 5곳 · 사건 2건 · 지명·교역로 1건");
  buttons()[0].onclick!({});
  expect(onPick.mock.calls[0]).toContain(many[3]);
});

test("filters narrow the results, are announced, and reset on reopening", () => {
  const {
    trigger,
    dialog,
    results,
    picker,
    buttons,
    eventButtons,
    type,
    status,
  } = openPicker();
  picker.setEvents(history);
  const filter = (name: string) =>
    dialog.querySelector(`[data-filter=${name}]`);
  const pressed = () =>
    ["all", "country", "event"].filter(
      (name) => filter(name).attributes.get("aria-pressed") === "true",
    );
  expect(pressed()).toEqual(["all"]);
  expect(
    results.querySelector(".country-hits").querySelector("h3").textContent,
  ).toBe("기원전 108년의 나라");
  filter("event").onclick!({});
  expect(pressed()).toEqual(["event"]);
  expect(buttons()).toEqual([]);
  expect(eventButtons()).toHaveLength(4);
  type("신라");
  expect(status()).toContain("찾는 사건이 없어요");
  filter("country").onclick!({});
  expect(buttons()).toHaveLength(1);
  expect(eventButtons()).toEqual([]);
  trigger.onclick!({});
  expect(pressed()).toEqual(["all"]);
});

test("picking an event closes the list, and can be repeated", () => {
  const { trigger, picker, eventButtons, type, onEvent, onPick } = openPicker();
  picker.setEvents(history);
  for (let i = 0; i < 2; i++) {
    trigger.onclick!({});
    type("476");
    eventButtons()[0].onclick!({});
  }
  expect(onEvent.mock.calls).toEqual([[fall], [fall]]);
  expect(onPick).not.toHaveBeenCalled();
});

test("late and failed data is explained without blocking the other kind", () => {
  const { picker, buttons, eventButtons, type, status } = openPicker();
  type("멸망");
  expect(status()).toContain("사건을 불러오는 중이에요");
  picker.setEvents(history);
  expect(eventButtons()).toHaveLength(2);
  picker.clear();
  expect(eventButtons()).toHaveLength(2);
  expect(status()).toContain("나라 목록을 아직 불러오지 못했어요");
  picker.update(rows);
  picker.setEvents(null);
  type("신라");
  expect(buttons()).toHaveLength(1);
  expect(status()).toContain("사건을 불러오지 못했어요");
});

test("the tip stays dismissed and moves focus to the country list", () => {
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  });
  const tip = document.querySelector(".tip");
  tip.hidden = true;
  setupTip();
  expect(tip.hidden).toBe(false);
  expect(document.activeElement).toBeNull();
  tip.querySelector("button").onclick!({});
  expect(tip.hidden).toBe(true);
  expect(document.activeElement).toBe(document.querySelector(".find-country"));
  setupTip();
  expect(tip.hidden).toBe(true);
});

test("the tip still works when storage is blocked", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
  const tip = document.querySelector(".tip");
  const dismiss = setupTip();
  expect(tip.hidden).toBe(false);
  dismiss();
  expect(tip.hidden).toBe(true);
});
