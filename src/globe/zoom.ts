import type { GlobeInstance } from "globe.gl";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  clampCamera,
  formatCamera,
  maxAltitude,
  minAltitude,
  parseCamera,
} from "./camera";

type ZoomControls = Pick<
  OrbitControls,
  "minDistance" | "maxDistance" | "zoomSpeed"
>;

// 35% slower than globe.gl's own altitude-based speed.
export function zoomSpeed(altitude: number) {
  return Math.sqrt(altitude) * 0.5 * 0.65;
}

export function setupZoom(
  globe: Pick<
    GlobeInstance,
    "controls" | "getGlobeRadius" | "pointOfView" | "onZoom"
  >,
  rawCamera: string | null,
  onCamera: (camera: string) => void,
) {
  const controls = globe.controls() as ZoomControls;
  const radius = globe.getGlobeRadius();
  controls.minDistance = radius * (1 + minAltitude);
  controls.maxDistance = radius * (1 + maxAltitude);

  const linked = parseCamera(rawCamera);
  const view = clampCamera(linked ?? { lat: 35, lng: 112, altitude: 2.1 });
  globe.pointOfView(view);
  // The first wheel event can arrive before the first camera change.
  controls.zoomSpeed = zoomSpeed(view.altitude);
  globe.onZoom((position) => {
    // globe.gl resets the speed just before each of these calls.
    controls.zoomSpeed = zoomSpeed(position.altitude);
    onCamera(formatCamera(position));
  });
  if (linked && linked.altitude !== view.altitude) onCamera(formatCamera(view));
}
