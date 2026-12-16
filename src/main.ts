import { showRoute } from "./panel/trade";
import { trade } from "./data/trade";
import type { Location } from "./data/geography";
import type { Layers } from "./data/layers";
import { sheetQuery } from "./panel/layout";
import { emptyGeography } from "./data/geography";
import { setupGeographyDetail } from "./panel/geography";

import { setupLayers, loadLayerSettings } from "./panel/layers";
import {
  activeGroups,
  effectiveTheory,
  parseTheoryChoices,
  writeTheoryChoices,
  type Theory,
} from "./data/theories";
import { setupTheories } from "./panel/theories";
import { isNearbyEvent, type HistoryEvent } from "./data/events";
import { setupEvents, showEventsError } from "./panel/events";
import { setupSheets } from "./panel/sheets";
import { setupPanel } from "./panel/panel";
import { setupPicker } from "./panel/picker";
import { setupHelp } from "./panel/help";
import { setupTip } from "./panel/tip";
import {
  loadExtras,
  loadGeography,
  loadEpoch,
  loadEpochs,
  loadLand,
  loadNames,
} from "./data/loader";
import {
  activeOverlays,
  recipeVersion,
  mergeYear,
  type OverlayFeature,
} from "./data/merge";
import { findEpoch } from "./data/epochs";
import { setupSlider } from "./timeline/slider";
import { setupYearForm } from "./timeline/year-form";
import { createEpochSwitcher } from "./timeline/switcher";
import { setupYearShortcuts } from "./timeline/shortcuts";
import { parseYear, stepYear } from "./timeline/year";
import { viewHref } from "./view-href";
import "./style.css";

const message = document.createElement("p");
message.setAttribute("role", "alert");

function reportError(error: unknown) {
  console.error(error);
  document.querySelector(".loading")?.remove();
  message.textContent =
    "지도 데이터를 불러오지 못했습니다. 잠시 후 다시 시도하세요.";
  document.body.append(message);
}

async function start() {
  const url = new URL(location.href);
  const about = document.querySelector<HTMLAnchorElement>(".about")!;
  function syncAboutLink() {
    about.href = viewHref("./about.html", url.searchParams);
  }
  syncAboutLink();
  let timer: number;
  let lastSave = -Infinity;
  function saveUrl() {
    lastSave = performance.now();
    history.replaceState(history.state, "", url);
  }
  function scheduleSave() {
    // Navigation can happen before the throttled history update.
    syncAboutLink();
    // Coalesce continuous input to avoid browser history rate limits.
    clearTimeout(timer);
    const delay = lastSave + 350 - performance.now();
    if (delay <= 0) saveUrl();
    else timer = window.setTimeout(saveUrl, delay);
  }

  let currentYear = parseYear(url.search);
  let initialized = false;
  let syncYearForm: (year: number) => void = () => {};
  const setYear = setupSlider(currentYear, (year) => {
    currentYear = year;
    syncYearForm(year);
    url.searchParams.set("year", String(year));
    scheduleSave();
    if (initialized) render(year);
  });
  syncYearForm = setupYearForm(() => currentYear, setYear);
  setupHelp();
  setupYearShortcuts((delta) => setYear(stepYear(currentYear, delta)));
  window.addEventListener("pagehide", saveUrl);

  // Start the selected epoch as soon as the index arrives. The switcher
  // shares this cached request and owns display, retries and neighbor loads.
  const index = loadEpochs().then((epochs) => {
    const first = findEpoch(epochs, currentYear);
    if (first) void loadEpoch(first).catch(() => {});
    return epochs;
  });
  const [epochs, land, names, { createGlobe }] = await Promise.all([
    index,
    loadLand(),
    loadNames(),
    import("./globe/globe"),
  ]);
  const container = document.querySelector("main")!;
  const theories: Theory[] = [];
  let overlays: OverlayFeature[] = [];
  const panel = setupPanel(container, names, theories);
  const sheets = setupSheets(() => globe.clearSelection());
  let geographyData = emptyGeography;
  let nameMode: Layers["names"] = "past";
  const showPlace = setupGeographyDetail(
    () => geographyData,
    () => currentYear,
    () => nameMode,
    names,
  );
  function openDetail(item: Location) {
    const route = trade.routes.find((r) => r.id === item.id);
    if (!route) return showPlace(item);
    const original = currentYear;
    showRoute(
      document.querySelector<HTMLDialogElement>(".geo-detail")!,
      route,
      currentYear,
      (record, year, point) => {
        globe.geography.visit(record, () => setYear(original), point);
        if (year !== currentYear) setYear(year);
      },
    );
  }
  const globe = createGlobe(
    container,
    land,
    names,
    (feature) => {
      if (feature) {
        sheets.open("polity");
        dismissTip?.();
      }
      panel.select(feature);
      if (!feature) sheets.closePolity();
    },
    (camera) => {
      url.searchParams.set("camera", camera);
      scheduleSave();
    },
    openDetail,
  );
  panel.bindClose(globe.clearSelection);
  let dismissTip: (() => void) | undefined;
  const picker = setupPicker(
    names,
    (feature, trigger) => {
      globe.selectPolity(feature);
      panel.returnTo(trigger);
    },
    (event) => {
      // Open the panel first, so the event can take focus.
      sheets.openEvents();
      eventPanel?.open(event);
    },
    () => currentYear,
    (location, year) => {
      dismissTip?.();
      if (window.matchMedia(sheetQuery).matches) sheets.collapse();
      if (year !== undefined) setYear(year);
      if (trade.routes.some((r) => r.id === location.id)) openDetail(location);
      else globe.geography.locate(location);
    },
  );

  let pinned: HistoryEvent | null = null;
  let eventPanel: ReturnType<typeof setupEvents> | undefined;
  const choices = new Map<string, string>();
  let theoryIds = new Set<string>();
  const select = createEpochSwitcher(
    epochs,
    loadEpoch,
    (base, year) => {
      const features = mergeYear(base, overlays, year, theoryIds);
      globe.setPolities(features, panel.update(features));
      picker.update(features);
      if (!container.dataset.ready) {
        container.dataset.ready = "true";
        document.querySelector(".loading")?.remove();
        dismissTip = setupTip();
        void addLayers().catch(reportLayerError);
      }
    },
    (year) =>
      activeOverlays(overlays, year, theoryIds).map((f) =>
        recipeVersion(f.properties, year),
      ),
    picker.clear,
  );
  const showTheories = setupTheories(choices, (theory) => {
    choices.set(theory.group, theory.id);
    writeTheoryChoices(url.searchParams, theories, choices);
    scheduleSave();
    render(currentYear);
  });

  function render(year: number) {
    globe.geography.setYear(year);
    if (pinned && !isNearbyEvent(pinned, year)) {
      pinned = null;
      globe.pinEvent(null);
    }
    eventPanel?.show(year, pinned);
    const groups = activeGroups(theories, year, overlays);
    const questions = groups.filter((group) => group.length > 1);
    sheets.setTheoryAvailability(questions.length > 0);
    showTheories(questions);
    theoryIds = new Set(
      groups.map((group) => effectiveTheory(group, choices).id),
    );
    message.remove();
    select(year).catch(reportError);
  }

  function reportLayerError(error: unknown) {
    console.warn(error);
    if (document.querySelector(".extra-error")) return;
    const notice = document.createElement("p");
    notice.className = "extra-error";
    notice.setAttribute("role", "status");
    notice.textContent = "일부 추가 정보를 불러오지 못했습니다.";
    document.body.append(notice);
  }

  async function addLayers() {
    const geography = loadGeography().catch((error) => {
      reportLayerError(error);
      return emptyGeography;
    });
    const extra = await loadExtras(reportLayerError);
    if (loadLayerSettings().seas === "on") globe.setSeas(extra.seas);
    const available: (keyof Layers)[] = extra.seas.length ? ["seas"] : [];
    void geography.then((data) => {
      available.push("terrain", "routes");
      geographyData = data;
      picker.setGeography(data);
      if (data.dates.roles.length) available.push("capitals");
      if (data.dates.names.length) available.push("names");
      if (data.cities.length) available.push("cities");
      if (data.rivers.length) available.push("rivers");
      document.querySelector<HTMLElement>(".river-note")!.hidden =
        !data.rivers.length;
      setupLayers(available, (settings) => {
        globe.setSeas(settings.seas === "on" ? extra.seas : []);
        nameMode = settings.names;
        void globe.terrain.set(settings.terrain === "on");
        globe.geography.set(data, settings);
      });
    });
    if (extra.events) {
      eventPanel = setupEvents(extra.events, {
        onSelect(event) {
          dismissTip?.();
          pinned = event;
          setYear(event.year);
          globe.pinEvent(event);
        },
        onClear() {
          pinned = null;
          globe.pinEvent(null);
          eventPanel?.show(currentYear, null);
        },
        onShowMap: sheets.collapse,
      });
    } else showEventsError();
    picker.setEvents(extra.events);
    if (extra.theories) {
      theories.push(...extra.theories);
      for (const [group, id] of parseTheoryChoices(url.searchParams, theories))
        choices.set(group, id);
      writeTheoryChoices(url.searchParams, theories, choices);
      scheduleSave();
    }
    overlays = extra.overlays;
    render(currentYear);
  }

  initialized = true;
  render(currentYear);
}
start().catch(reportError);
