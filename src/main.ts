import {
  activeGroups,
  effectiveTheory,
  parseTheoryChoices,
  writeTheoryChoices,
} from "./data/theories";
import { setupTheories } from "./panel/theories";
import { isNearbyEvent, type HistoryEvent } from "./data/events";
import { setupEvents } from "./panel/events";
import { setupSheets } from "./panel/sheets";
import { setupPanel } from "./panel/panel";
import {
  loadEvents,
  loadEpoch,
  loadEpochs,
  loadLand,
  loadNames,
  loadOverlays,
  loadSeas,
  loadTheories,
} from "./data/loader";
import { activeOverlays, mergeYear } from "./data/merge";
import { createGlobe } from "./globe/globe";
import { setupSlider } from "./timeline/slider";
import { createEpochSwitcher } from "./timeline/switcher";
import { parseYear } from "./timeline/year";
import "./style.css";

const message = document.createElement("p");
message.setAttribute("role", "alert");

function reportError(error: unknown) {
  console.error(error);
  message.textContent =
    "지도 데이터를 불러오지 못했습니다. 잠시 후 다시 시도하세요.";
  document.body.append(message);
}

async function start() {
  const [land, epochs, names, seas, theories, overlays, events] =
    await Promise.all([
      loadLand(),
      loadEpochs(),
      loadNames(),
      loadSeas(),
      loadTheories(),
      loadOverlays(),
      loadEvents(),
    ]);
  const container = document.querySelector("main")!;
  const panel = setupPanel(container, names, theories);
  const sheets = setupSheets(() => globe.clearSelection());
  const url = new URL(location.href);
  let timer: number;
  let lastSave = -Infinity;
  function saveUrl() {
    lastSave = performance.now();
    history.replaceState(history.state, "", url);
  }
  function scheduleSave() {
    // Coalesce continuous input to avoid browser history rate limits.
    clearTimeout(timer);
    const delay = lastSave + 350 - performance.now();
    if (delay <= 0) saveUrl();
    else timer = window.setTimeout(saveUrl, delay);
  }

  const globe = createGlobe(
    container,
    land,
    names,
    seas,
    (feature) => {
      if (feature) sheets.openPolity();
      panel.select(feature);
    },
    (camera) => {
      url.searchParams.set("camera", camera);
      scheduleSave();
    },
  );
  panel.bindClose(globe.clearSelection);

  let pinned: HistoryEvent | null = null;
  const showEvents = setupEvents(events, (event) => {
    pinned = event;
    setYear(event.year);
    globe.pinEvent(event);
  });
  const choices = parseTheoryChoices(url.searchParams, theories);
  let theoryIds = new Set<string>();
  const select = createEpochSwitcher(
    epochs,
    loadEpoch,
    (base, year) => {
      const features = mergeYear(base, overlays, year, theoryIds);
      globe.setPolities(features);
      container.dataset.ready = "true";
      panel.update(features);
    },
    (year) =>
      activeOverlays(overlays, year, theoryIds).map((f) => f.properties.id),
  );
  let currentYear = parseYear(url.search);
  const showTheories = setupTheories(choices, (theory) => {
    choices.set(theory.group, theory.id);
    render(currentYear);
  });

  function render(year: number) {
    if (pinned && !isNearbyEvent(pinned, year)) {
      pinned = null;
      globe.pinEvent(null);
    }
    showEvents(year, pinned);
    const groups = activeGroups(theories, year);
    sheets.setTheoryAvailability(groups.length > 0);
    showTheories(groups);
    theoryIds = new Set(
      groups.map((group) => effectiveTheory(group, choices).id),
    );
    message.remove();
    select(year).catch(reportError);

    url.searchParams.set("year", String(year));
    writeTheoryChoices(url.searchParams, theories, choices);
    scheduleSave();
  }

  const setYear = setupSlider(currentYear, (year) => {
    currentYear = year;
    render(year);
  });
  window.addEventListener("pagehide", saveUrl);
}
start().catch(reportError);
