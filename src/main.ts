import { setupPanel } from "./panel/panel";
import {
  loadEpoch,
  loadEpochs,
  loadLand,
  loadNames,
  loadOverlays,
  loadSeas,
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
  const [land, epochs, names, seas, overlays] = await Promise.all([
    loadLand(),
    loadEpochs(),
    loadNames(),
    loadSeas(),
    loadOverlays(),
  ]);
  const container = document.querySelector("main")!;
  const panel = setupPanel(container, names);
  const globe = createGlobe(container, land, names, seas, panel.select);
  panel.bindClose(globe.clearSelection);
  const theory = null;
  const select = createEpochSwitcher(
    epochs,
    loadEpoch,
    (base, year) => {
      const features = mergeYear(base, overlays, year, theory);
      globe.setPolities(features);
      container.dataset.ready = "true";
      panel.update(features);
    },
    (year) =>
      activeOverlays(overlays, year, theory).map((f) => f.properties.id),
  );
  const url = new URL(location.href);
  let timer: number;
  let lastSave = -Infinity;
  function saveYear() {
    lastSave = performance.now();
    history.replaceState(history.state, "", url);
  }
  setupSlider(parseYear(url.search), (year) => {
    message.remove();
    select(year).catch(reportError);
    url.searchParams.set("year", String(year));
    // Coalesce continuous input to avoid browser history rate limits.
    clearTimeout(timer);
    const delay = lastSave + 350 - performance.now();
    if (delay <= 0) saveYear();
    else timer = window.setTimeout(saveYear, delay);
  });
  window.addEventListener("pagehide", saveYear);
}
start().catch(reportError);
