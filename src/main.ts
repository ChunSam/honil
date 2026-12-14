import { findEpoch } from "./data/epochs";
import { loadEpoch, loadEpochs, loadLand } from "./data/loader";
import { createGlobe } from "./globe/globe";
import "./style.css";

const container = document.createElement("main");
document.body.append(container);
const globeReady = loadLand().then((land) => createGlobe(container, land));

async function showYear(year: number) {
  const [globe, epochs] = await Promise.all([globeReady, loadEpochs()]);
  const epoch = findEpoch(epochs, year);
  if (!epoch) throw new Error(`No epoch for ${year}`);
  const start = import.meta.env.DEV ? performance.now() : 0;
  globe.setPolities(await loadEpoch(epoch));
  if (import.meta.env.DEV) {
    console.debug(
      `Epoch ${year} fetch to polygonsData: ${(performance.now() - start).toFixed(1)} ms`,
    );
  }
}

showYear(476).catch((error) => {
  console.error(error);
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  message.textContent =
    "지도 데이터를 불러오지 못했습니다. `npm run build:data`를 먼저 실행하세요.";
  document.body.append(message);
});
