import { PerspectiveCamera } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { expect, test, vi } from "vitest";
import { setupZoom } from "../src/globe/zoom";

type View = { lat: number; lng: number; altitude: number };

function setup(raw: string | null, radius = 100) {
  const controls = { minDistance: 0, maxDistance: 0, zoomSpeed: 0.3 };
  const pointOfView = vi.fn();
  const onCamera = vi.fn();
  let zoomed!: (view: View) => void;
  const globe = {
    controls: () => controls,
    getGlobeRadius: () => radius,
    pointOfView,
    onZoom: (f: typeof zoomed) => (zoomed = f),
  };
  setupZoom(globe as unknown as Parameters<typeof setupZoom>[0], raw, onCamera);
  return {
    controls,
    pointOfView,
    onCamera,
    // globe.gl sets its own speed, then reports the view.
    change(view: View) {
      controls.zoomSpeed = Math.sqrt(view.altitude) * 0.5;
      zoomed(view);
    },
  };
}

test("limits follow the globe radius", () => {
  for (const radius of [100, 250]) {
    const { controls } = setup(null, radius);
    expect(controls.minDistance).toBeCloseTo(radius * 1.08);
    expect(controls.maxDistance).toBeCloseTo(radius * 4);
  }
});

test("zoom is 35% slower from the first wheel and after every reset", () => {
  const { controls, pointOfView, onCamera, change } = setup(null);
  expect(pointOfView).toHaveBeenCalledWith({
    lat: 35,
    lng: 112,
    altitude: 2.1,
  });
  expect(onCamera).not.toHaveBeenCalled();
  expect(controls.zoomSpeed).toBeCloseTo(Math.sqrt(2.1) * 0.5 * 0.65);
  for (const altitude of [1, 1, 0.08]) {
    change({ lat: 1, lng: 2, altitude });
    expect(controls.zoomSpeed).toBeCloseTo(Math.sqrt(altitude) * 0.5 * 0.65);
  }
  expect(onCamera).toHaveBeenLastCalledWith("1.000000,2.000000,0.080000");
});

test.each([
  ["37,127,0.001", 0.08, "37.000000,127.000000,0.080000"],
  ["37,127,99", 3, "37.000000,127.000000,3.000000"],
])("link %s opens within limits and is rewritten", (raw, altitude, saved) => {
  const { pointOfView, onCamera } = setup(raw);
  expect(pointOfView).toHaveBeenCalledWith({ lat: 37, lng: 127, altitude });
  expect(onCamera.mock.calls).toEqual([[saved]]);
});

test("a link within limits is left as it is", () => {
  const { pointOfView, onCamera } = setup("37,127,0.4");
  expect(pointOfView).toHaveBeenCalledWith({
    lat: 37,
    lng: 127,
    altitude: 0.4,
  });
  expect(onCamera).not.toHaveBeenCalled();
});

test("zooming to an off-center cursor stays within the limits", () => {
  const camera = new PerspectiveCamera(50, 1, 0.05, 1000);
  camera.position.set(0, 0, 310);
  const controls = new OrbitControls(camera, null);
  controls.zoomToCursor = true;
  controls.minDistance = 108;
  controls.maxDistance = 400;
  controls.domElement = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  } as unknown as HTMLElement;
  // globe.gl keeps the target on the globe's center in the same way.
  controls.addEventListener("change", () => controls.target.setScalar(0));
  controls.update();
  const internal = controls as unknown as {
    _updateZoomParameters(x: number, y: number): void;
  };
  function wheel(scale: number) {
    internal._updateZoomParameters(60, 45);
    controls.dollyIn(scale);
    const distance = camera.position.length();
    expect(distance).toBeGreaterThanOrEqual(108 - 1e-6);
    expect(distance).toBeLessThanOrEqual(400 + 1e-6);
    return distance;
  }
  for (let i = 0; i < 200; i++) wheel(0.95);
  expect(wheel(0.95)).toBeLessThan(112);
  for (let i = 0; i < 200; i++) wheel(1 / 0.95);
  expect(wheel(1 / 0.95)).toBeGreaterThan(390);
});
