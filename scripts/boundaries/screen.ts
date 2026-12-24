import { maskErrors } from "./graph.ts";
type Camera = {
  lat: number;
  lng: number;
  altitude: number;
  width: number;
  height: number;
  fov: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
};
type Probe = {
  x: number;
  y: number;
  owner: string | null;
  picked: string | null;
  rgb: [number, number, number] | number[];
};
// Camera and crop are in CSS pixels at 1x. Supply observed click IDs and a
// reference swatch separately, since different countries can share a color.
export function probeScreen(
  image: { data: Uint8Array; width: number; height: number },
  c: Camera,
  probes: Probe[],
  land: (x: number, y: number) => boolean,
) {
  if (
    !probes.length ||
    image.data.length !== 4 * image.width * image.height ||
    image.width <= 0 ||
    image.height <= 0
  )
    throw Error("Missing probes or pixels");
  const bad = new Set(
    maskErrors(
      probes,
      probes.map((p) => p.picked),
      land,
    ),
  );
  const rad = Math.PI / 180;
  const f = (c.height * c.zoom) / (2 * Math.tan((c.fov * rad) / 2));
  const phi = c.lat * rad;
  probes.forEach(({ x, y, rgb }, i) => {
    const d = (x - c.lng) * rad,
      t = y * rad;
    const z =
      Math.sin(phi) * Math.sin(t) + Math.cos(phi) * Math.cos(t) * Math.cos(d);
    const east = Math.cos(t) * Math.sin(d),
      north =
        Math.cos(phi) * Math.sin(t) - Math.sin(phi) * Math.cos(t) * Math.cos(d);
    const scale = f / (1 + c.altitude - z);
    const u = Math.floor(c.width / 2 + east * scale - c.offsetX),
      v = Math.floor(c.height / 2 - north * scale - c.offsetY);
    if (
      !Number.isFinite(u + v) ||
      z < 1 / (1 + c.altitude) ||
      u < 0 ||
      v < 0 ||
      u >= image.width ||
      v >= image.height ||
      rgb.length !== 3 ||
      rgb.some((v) => !Number.isFinite(v) || v < 0 || v > 255) ||
      rgb.some(
        (channel, j) =>
          Math.abs(image.data[(v * image.width + u) * 4 + j] - channel) > 18,
      )
    )
      bad.add(i);
  });
  return [...bad].sort((a, b) => a - b);
}
