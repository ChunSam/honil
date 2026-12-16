import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { PolityFeature } from "../src/data/loader";
import { featureCenter } from "../src/globe/camera";
import { filterCountries, listCountries } from "../src/panel/countries";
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
  const picker = setupPicker(names, onPick);
  expect(trigger.hidden).toBe(true);
  picker.update(rows);
  expect(trigger.hidden).toBe(false);
  trigger.onclick!({});
  const search = dialog.querySelector("input");
  const buttons = () =>
    dialog
      .querySelector("ul")
      .children.map((li) => (li as FakeElement).children[0] as FakeElement);
  return { trigger, dialog, search, buttons, onPick, picker };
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
  search.value = "없는 나라";
  search.oninput!();
  expect(dialog.querySelector("[role=status]").textContent).toContain(
    "찾는 나라가 없어요",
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
