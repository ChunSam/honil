import type { PolityFeature } from "../../src/data/loader";
import { beforeWest } from "./before-west.ts";
export function westContacts(v: number): number[][] {
  if (v === 12) return [[30.186212, 32.849082]];
  if (v === 21 || v === 22) return [[35.897, 36.184]];
  if (v === 23 || v === 24)
    return [
      [36.854731, 34.509471],
      [37.85, 37.82],
    ];
  if (v >= 40 && v <= 64)
    return [
      [45.165, 33.55],
      [45.272244, 34.9177],
    ];
  return [];
}
// Discard only the western WeakMap keys. Chera and Urartu stay active.
export function preWestFills(rows: PolityFeature[]) {
  return beforeWest(rows).map((f) =>
    [51, 116, 121, 406].includes(f.properties.row ?? -1)
      ? { ...f, properties: { ...f.properties } }
      : f,
  );
}
// One degree covers each edited patch, including the smaller eastern sliver.
// The diagonal half field of view bounds a square frame at every rotation.
export function nearWest([y, x, h]: number[], v: number) {
  const c = Math.PI / 180;
  return westContacts(v).some(([lat, lng]) => {
    const dot =
      Math.sin(y * c) * Math.sin(lat * c) +
      Math.cos(y * c) * Math.cos(lat * c) * Math.cos((x - lng) * c);
    const d = Math.max(0, Math.acos(Math.max(-1, Math.min(1, dot))) - c);
    return (
      d < Math.acos(1 / (1 + h)) + 0.02 &&
      Math.sin(d) < (1 + h - Math.cos(d)) * 0.69 + 0.005
    );
  });
}
