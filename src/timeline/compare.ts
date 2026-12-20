import { SLIDER_MAX_YEAR } from "../data/epochs";
import { readYear, stepYear } from "./year";
export type Side = 0 | 1;
export type Pair = {
  years: [number, number];
  side: Side;
  original: { year: number; camera: string | null };
};
export function begin(
  year: number,
  camera: string | null,
  other = stepYear(year, year === SLIDER_MAX_YEAR ? -1 : 1),
): Pair {
  return { years: [year, other], side: 0, original: { year, camera } };
}
export function swap(pair: Pair): Pair {
  const [a, b] = pair.years;
  return { ...pair, years: [b, a], side: pair.side === 0 ? 1 : 0 };
}
export function readPair(params: URLSearchParams) {
  const a = readYear(params.get("year")),
    b = readYear(params.get("compare"));
  if (!a || !b) return null;
  const pair = begin(a, params.get("camera"), b);
  if (params.get("side") === "b") pair.side = 1;
  return pair;
}
// Both sides use the existing camera parameter.
export function writePair(params: URLSearchParams, pair: Pair | null) {
  params.delete("compare");
  params.delete("side");
  if (!pair) return;
  params.set("year", String(pair.years[0]));
  params.set("compare", String(pair.years[1]));
  if (pair.side) params.set("side", "b");
}
export function canSplit(width: number, fallback: boolean) {
  return width >= 800 && !fallback;
}
