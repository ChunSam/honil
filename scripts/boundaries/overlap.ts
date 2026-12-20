import clipping, { type MultiPolygon } from "polygon-clipping";
import { area } from "../remaining/measure.ts";
export function newOverlap(before: MultiPolygon, after: MultiPolygon) {
  if (!after.length) return 0;
  return area(before.length ? clipping.difference(after, before) : after);
}
