vi.mock("../src/panel/player", () => ({
  setupPlayer: () => ({ manual() {}, pause() {} }),
}));
vi.mock("../src/panel/comparison", () => ({
  setupComparison: () => ({ start() {}, change() {} }),
}));
import { createEpochSwitcher } from "../src/timeline/switcher";
import { afterEach, expect, test, vi } from "vitest";

const mock = vi.hoisted(() => ({
  slider: vi.fn(),
  loadGeography: vi.fn(),
  setYear: vi.fn(),
  setGeography: vi.fn(),
  setPolities: vi.fn(),
  showEvents: vi.fn(),
  showTheories: vi.fn(),
  loadExtras: vi.fn(),
  updateCountries: vi.fn(),
  clearCountries: vi.fn(),
  setEvents: vi.fn(),
  setupEvents: vi.fn(),
  pinEvent: vi.fn(),
  dismissTip: vi.fn(),
}));

vi.mock("../src/timeline/slider", () => ({ setupSlider: mock.slider }));
vi.mock("../src/timeline/year-form", () => ({ setupYearForm: () => () => {} }));
vi.mock("../src/panel/picker", () => ({
  setupPicker: () => ({
    update: mock.updateCountries,
    setGeography: mock.setGeography,
    clear: mock.clearCountries,
    setEvents: mock.setEvents,
  }),
}));
vi.mock("../src/panel/layers", () => ({
  setupLayers: vi.fn(),
  loadLayerSettings: () => ({ seas: "on" }),
}));
vi.mock("../src/panel/geography", () => ({ setupGeographyDetail: vi.fn() }));
vi.mock("../src/panel/map-error", () => ({
  setupMapError: () => ({
    run: (task: () => Promise<unknown>) => task(),
    clear() {},
    show(error: unknown) {
      throw error;
    },
  }),
}));
vi.mock("../src/panel/help", () => ({ setupHelp() {} }));
vi.mock("../src/panel/tip", () => ({ setupTip: () => mock.dismissTip }));
vi.mock("../src/panel/panel", () => ({
  setupPanel: () => ({ setHistories() {}, bindClose() {}, update() {} }),
}));
vi.mock("../src/panel/sheets", () => ({
  setupSheets: () => ({ setTheoryAvailability() {} }),
}));
vi.mock("../src/panel/events", () => ({
  showEventsError: vi.fn(),
  setupEvents: mock.setupEvents.mockReturnValue({ show: mock.showEvents }),
}));
vi.mock("../src/panel/theories", () => ({
  setupTheories: () => mock.showTheories,
}));
vi.mock("../src/globe/globe", () => ({
  createGlobe: () => ({
    setPolities: mock.setPolities,
    pinEvent: mock.pinEvent,
    setSeas() {},
    geography: { setYear: mock.setYear, set: vi.fn() },
  }),
}));
vi.mock("../src/data/loader", () => ({
  loadHistories: async () => [],
  loadNames: async () => ({}),
  loadLand: async () => [],
  loadEpochs: async () => [
    { start: -110, end: -92 },
    { start: 476, end: 479 },
  ],
  loadEpoch: async () => [],
  loadExtras: mock.loadExtras,
  loadGeography: mock.loadGeography,
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

test("shows the URL year before the globe and applies late layers once at the latest year", async () => {
  const container = { addEventListener: vi.fn(), dataset: {}, remove() {} };
  const history = { replaceState: vi.fn() };
  vi.stubGlobal("history", history);
  vi.stubGlobal("location", {
    href: "https://example.org/?year=476&theory=other",
  });
  vi.stubGlobal("document", {
    querySelector: () => container,
    querySelectorAll: () => [container],
    createElement: () => ({ setAttribute() {}, remove() {} }),
  });
  vi.stubGlobal("window", { addEventListener() {}, setTimeout: vi.fn() });
  mock.slider.mockImplementation((year, onYear) => {
    expect(year).toBe(476);
    expect(mock.setPolities).not.toHaveBeenCalled();
    onYear(year);
    return onYear;
  });
  let finish!: (data: unknown) => void;
  mock.loadExtras.mockImplementation(() => {
    expect(mock.setPolities).toHaveBeenCalledOnce();
    return new Promise((resolve) => {
      finish = resolve;
    });
  });
  let finishGeography!: (value: unknown) => void;
  mock.loadGeography.mockReturnValue(
    new Promise((resolve) => {
      finishGeography = resolve;
    }),
  );
  await import("../src/main");
  await vi.waitFor(() => expect(mock.loadExtras).toHaveBeenCalledOnce());
  expect(mock.showEvents).not.toHaveBeenCalled();
  expect(mock.clearCountries).toHaveBeenCalledOnce();
  expect(mock.updateCountries).toHaveBeenCalledOnce();
  mock.slider.mock.calls[0][1](-100);
  // Cleared in the same tick as the year change, before the epoch loads.
  expect(mock.clearCountries).toHaveBeenCalledTimes(2);
  expect(mock.updateCountries).toHaveBeenCalledOnce();
  const group = { group: "location", from: -107, to: -92 };
  const theories = [
    { ...group, id: "main", default: true },
    { ...group, id: "other", default: false },
  ];
  finish({ seas: [], events: [], theories, overlays: [] });
  await vi.waitFor(() =>
    expect(mock.showEvents.mock.calls).toEqual([[-100, null]]),
  );
  expect(mock.setYear).toHaveBeenLastCalledWith(-100);
  expect(mock.setGeography).not.toHaveBeenCalled();
  const geography = { dates: { roles: [], names: [] }, cities: [], rivers: [] };
  finishGeography(geography);
  await vi.waitFor(() =>
    expect(mock.setGeography).toHaveBeenCalledWith(geography),
  );
  expect(mock.loadGeography).toHaveBeenCalledOnce();
  expect(mock.setEvents.mock.calls).toEqual([[[]]]);
  expect(mock.showTheories).toHaveBeenLastCalledWith([theories]);
  const url: URL = history.replaceState.mock.calls[0][2];
  expect(url.searchParams.get("theory")).toBe("other");
  expect(url.searchParams.get("year")).toBe("-100");

  expect(mock.dismissTip).not.toHaveBeenCalled();
  const event = { id: "e", year: -108 };
  const actions = mock.setupEvents.mock.calls[0][1];
  actions.onSelect(event);
  expect(mock.dismissTip).toHaveBeenCalledOnce();
  expect(mock.showEvents).toHaveBeenLastCalledWith(-108, event);
  expect(mock.pinEvent).toHaveBeenLastCalledWith(event, true, false);
  actions.onClear();
  expect(mock.pinEvent).toHaveBeenLastCalledWith(null);
  expect(mock.showEvents).toHaveBeenLastCalledWith(-108, null);
});
test("cancels stale work and reloads after a comparison", async () => {
  const show = vi.fn();
  const run = createEpochSwitcher([{ start: 1, end: 2 }], async () => 1, show);
  const pending = run(1);
  run.reset();
  await pending;
  expect(show).not.toHaveBeenCalled();
  await run(2);
  expect(show).toHaveBeenCalledWith(1, 2);
});
