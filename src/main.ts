import { milestoneCamera } from "./data/history";
import { comparisonYears } from "./data/changes";
import type { Visit } from "./panel/chronology";
import { setupPlayer } from "./panel/player";
import { mapPresenter } from "./timeline/present";
import { setupComparison } from "./panel/comparison";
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
import { changedPoints } from "./data/theory-change";
import { setupTheories } from "./panel/theories";
import { isNearbyEvent, type HistoryEvent } from "./data/events";
import { setupEvents, showEventsError } from "./panel/events";
import { setupSheets } from "./panel/sheets";
import { setupPanel } from "./panel/panel";
import { setupPicker } from "./panel/picker";
import { setupHelp } from "./panel/help";
import { setupMapError } from "./panel/map-error";
import { setupTip } from "./panel/tip";
import {
  loadCoastDetails,
  loadExtras,
  loadHistories,
  loadGeography,
  loadEpoch,
  loadEpochs,
  loadLand,
  loadNames,
} from "./data/loader";
import {
  displayVersions,
  mergeDisplayYear,
  type OverlayFeature,
} from "./data/merge";
import { watchFitted } from "./data/fitted-store";
import { findEpoch } from "./data/epochs";
import { setupSlider } from "./timeline/slider";
import { setupYearForm } from "./timeline/year-form";
import { createEpochSwitcher } from "./timeline/switcher";
import { setupYearShortcuts } from "./timeline/shortcuts";
import { parseYear, stepYear } from "./timeline/year";
import { viewHref } from "./view-href";
import "./style.css";

const mapError = setupMapError();

// The URL holds the year, camera and theories, so a reload keeps them.
function reloadPage() {
  location.reload();
  return new Promise<never>(() => {});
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

  let player: ReturnType<typeof setupPlayer> | undefined;
  let presenting = false;
  let ready = Promise.resolve();
  let comparison: ReturnType<typeof setupComparison> | undefined;
  let currentYear = parseYear(url.search);
  let initialized = false;
  let syncYearForm: (year: number) => void = () => {};
  const setYear = setupSlider(currentYear, (year) => {
    if (!presenting && !comparison?.active) player?.manual(year);
    currentYear = year;
    syncYearForm(year);
    url.searchParams.set("year", String(year));
    comparison?.change(year);
    scheduleSave();
    if (initialized) render(year);
  });
  syncYearForm = setupYearForm(() => currentYear, setYear);
  setupHelp();
  setupYearShortcuts((delta) => setYear(stepYear(currentYear, delta)));
  window.addEventListener("pagehide", saveUrl);

  // Start the selected epoch as soon as the index arrives. The switcher
  // shares this cached request and owns display, retries and neighbor loads.
  const loadIndex = async () => {
    const epochs = await loadEpochs();
    const first = findEpoch(epochs, currentYear);
    if (first) void loadEpoch(first).catch(() => {});
    return epochs;
  };
  let codeFailed = false;
  const loadGlobe = () =>
    import("./globe/globe").catch((error) => {
      codeFailed = true;
      throw error;
    });
  // A retry requests only what failed, because the loaders keep the rest.
  const loadBase = () =>
    Promise.all([loadIndex(), loadLand(), loadNames(), loadGlobe()]);
  const [epochs, land, names, { createGlobe }] = await new Promise<
    Awaited<ReturnType<typeof loadBase>>
  >((resolve) => {
    void mapError.run(async () => {
      // Browsers may remember a failed module until the page reloads.
      if (codeFailed) return reloadPage();
      resolve(await loadBase());
    });
  });
  const container = document.querySelector("main")!;
  const theories: Theory[] = [];
  let overlays: OverlayFeature[] = [];
  let visit: Visit = () => {};
  const panel = setupPanel(container, names, theories, (...args) =>
    visit(...args),
  );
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
    player?.pause();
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
  function selectFeature(
    feature: import("./data/loader").PolityFeature | null,
  ) {
    player?.pause();
    if (feature) {
      sheets.open("polity");
      dismissTip?.();
    }
    panel.select(feature);
    if (!feature) sheets.closePolity();
  }
  const globe = createGlobe(
    container,
    land,
    names,
    selectFeature,
    (camera) => {
      comparison?.second?.move(camera);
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
    (id, trigger) => {
      dismissTip?.();
      globe.clearSelection();
      sheets.open("polity");
      panel.openHistory(id);
      panel.returnTo(trigger);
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
      const features = mergeDisplayYear(base, overlays, year, theoryIds);
      globe.setPolities(features, year, panel.update(features));
      picker.update(features);
      if (!container.dataset.ready) {
        container.dataset.ready = "true";
        document.querySelector(".loading")?.remove();
        dismissTip = setupTip();
        void addLayers().catch(reportLayerError);
      }
    },
    (year) => displayVersions(overlays, year, theoryIds),
    picker.clear,
  );
  const showTheories = setupTheories(choices, (theory) => {
    const group = theories.filter((t) => t.group === theory.group);
    const previous = effectiveTheory(group, choices);
    choices.set(theory.group, theory.id);
    globe.reveal(changedPoints(overlays, currentYear, previous.id, theory.id));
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
    mapError.clear();
    if (comparison?.active) comparison.render();
    else void mapError.run(() => (ready = select(year)));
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
    const histories = loadHistories().catch((error) => {
      reportLayerError(error);
      return [];
    });
    const geography = loadGeography().catch((error) => {
      reportLayerError(error);
      return emptyGeography;
    });
    const extra = await loadExtras(reportLayerError);
    let layers = loadLayerSettings();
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
        layers = settings;
        const peer = comparison?.second;
        if (peer) applyLayers(peer);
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
          globe.pinEvent(event, true, !!returning);
        },
        onClear() {
          pinned = null;
          globe.pinEvent(null);
          eventPanel?.show(currentYear, null);
        },
        onShowMap: sheets.collapse,
        onShowYear(year) {
          setYear(year);
          if (window.matchMedia(sheetQuery).matches) sheets.collapse();
        },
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
    const missed = watchFitted((year) => {
      void loadCoastDetails({ start: year, end: year }).then(() =>
        render(currentYear),
      );
    });
    // Compare the first map with its stored outlines again.
    if (missed) select.reset();
    function applyLayers(peer: typeof globe) {
      peer.setSeas(
        layers.seas === "on" ? extra.seas.map((s) => ({ ...s })) : [],
      );
      peer.geography.set(geographyData, layers);
      void peer.terrain.set(layers.terrain === "on");
    }
    type Reading = {
      country: ReturnType<typeof panel.current>;
      pin: typeof pinned;
    };
    const readings: Reading[] = [];
    const remember = (): Reading => ({ country: panel.current(), pin: pinned });
    function restore(reading: Reading) {
      panel.restore(reading.country);
      pinned = reading.pin;
      globe.pinEvent(pinned, false);
    }
    let initial: Reading;
    comparison = setupComparison({
      main: container,
      globe,
      epochs,
      params: url.searchParams,
      events: extra.events ?? [],
      theories,
      choices,
      overlays,
      year: () => currentYear,
      setYear,
      switchSide(from, to, swapping) {
        readings[from] = remember();
        if (swapping) readings.reverse();
        else
          restore({
            ...readings[to],
            country: readings[to].country ?? panel.current(),
          });
      },
      finish() {
        restore(initial);
        readings.length = 0;
      },
      reset() {
        player?.pause();
        initial = remember();
        readings.push(initial, { country: initial.country, pin: null });
        dismissTip?.();
        select.reset();
      },
      make(el) {
        const peer = createGlobe(
          el,
          land,
          names,
          (feature) => {
            comparison?.activateOther();
            selectFeature(feature);
          },
          (camera) => globe.move(camera),
          (item) => {
            comparison?.activateOther();
            openDetail(item);
          },
        );
        applyLayers(peer);
        return peer;
      },
      clear() {
        panel.suspend();
        picker.clear();
      },
      publish(features, year) {
        globe.setPolities(features, year, panel.update(features));
        picker.update(features);
      },
    });
    if (extra.events) {
      document
        .querySelector(".play-open")!
        .addEventListener("click", () => dismissTip?.());
      player = setupPlayer(
        extra.events,
        () => currentYear,
        mapPresenter(
          epochs,
          (year) => {
            presenting = true;
            try {
              setYear(year);
            } finally {
              presenting = false;
            }
          },
          () => ready,
        ),
        (event) => {
          sheets.openEvents();
          eventPanel?.open(event);
        },
      );
      for (const el of document.querySelectorAll(
        ".find-country,.year-jump,.layers-open,.help-open,.theory-context,.tabs button",
      ))
        el.addEventListener("click", player.pause);
    }
    const back = document.querySelector<HTMLButtonElement>(".history-back")!;
    const countryPanel = document.querySelector<HTMLElement>(".polity")!;
    let returning: (() => void) | undefined;
    back.onclick = () => returning?.();
    visit = (entry, action, button, range) => {
      if (!returning) {
        const pair = comparison?.snapshot(),
          savedReadings = readings.slice(),
          oldInitial = initial;
        const closePlayback =
          document.querySelector<HTMLElement>(".play-bar")!.hidden;
        const sourceYear = currentYear,
          sourceCamera = globe.camera(),
          scroll = countryPanel.scrollTop;
        const saved = remember(),
          theory = new Map(choices);
        back.hidden = false;
        returning = () => {
          returning = undefined;
          back.hidden = true;
          if (closePlayback) player?.close();
          else player?.pause();
          if (comparison?.active)
            document.querySelector<HTMLButtonElement>(".end-compare")!.click();
          choices.clear();
          for (const [k, v] of theory) choices.set(k, v);
          writeTheoryChoices(url.searchParams, theories, choices);
          globe.geography.clear();
          restore(saved);
          select.reset();
          globe.move(sourceCamera);
          sheets.open("polity");
          let loaded: Promise<unknown>;
          if (pair && comparison) {
            loaded = comparison.resume(pair);
            initial = oldInitial;
            readings.splice(0, readings.length, ...savedReadings);
          } else {
            setYear(sourceYear);
            loaded = ready;
          }
          void loaded
            .then(() => {
              countryPanel.scrollTop = scroll;
              const target = button.isConnected
                ? button
                : countryPanel.querySelector<HTMLElement>(
                    '[data-entry="' +
                      entry.id +
                      '"] [data-action="' +
                      action +
                      '"]',
                  );
              (target ?? countryPanel).focus({ preventScroll: true });
            })
            // The map itself already reports a failed load.
            .catch(console.error);
        };
      }
      if (action === "play" && range) {
        if (window.matchMedia(sheetQuery).matches) sheets.collapse();
        setYear(range[0]);
        globe.move(milestoneCamera(entry, extra.events ?? []));
        player?.preset(range);
      } else if (action === "compare") {
        const years = comparisonYears(entry.event);
        if (years) {
          if (window.matchMedia(sheetQuery).matches) sheets.collapse();
          comparison?.openYears(years);
        }
      } else if (action === "event") {
        const e = extra.events?.find((e) => e.id === entry.event);
        if (e) {
          sheets.open("events");
          eventPanel?.open(e);
        }
      } else if (entry.from !== null) {
        setYear(entry.from);
        if (action === "capital") {
          const city = geographyData.cities.find((c) => c.id === entry.capital);
          if (city) globe.geography.locate(city);
          if (window.matchMedia(sheetQuery).matches) sheets.collapse();
        }
      }
    };
    void Promise.all([histories, geography])
      .then(([rows, data]) =>
        panel.setHistories(
          rows,
          (extra.events ?? []).map((e) => e.id),
          data.cities.map((c) => c.id),
        ),
      )
      .catch(reportLayerError);
    comparison.start();
    render(currentYear);
  }

  initialized = true;
  render(currentYear);
}
start().catch((error) => mapError.show(error, reloadPage));
