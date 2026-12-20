import { beforeEastern } from "../../src/data/roman-islands.ts";
import type { PolityFeature } from "../../src/data/loader";
export function beforeWest500(rows: PolityFeature[]) {
  return beforeEastern(rows, [3911, 3912, 43, 884, 892, 3694, 3697, 893]);
}
export function west500Contacts(year: number) {
  const points = [
    [37.75, 26.84],
    [29.8, 48.2],
    [30, 48.06],
    [35.2, 24.1],
    [35.2, 25.95],
    [34.95, 32.7],
    [35.3, 34.1],
    [39.15, 26.27],
    [36.8, 27.1],
    [37.6, 26.2],
    [36.2, 27.96],
    [38.35, 26],
    [39.5, 26.2],
    [38.3, 26.8],
    [37.1, 27.6],
    [36.7, 29.1],
    [36.6, 31.4],
    [26, 50.55],
    [12.5, 54],
    [15.7, 40.1],
  ];
  if (year >= 947)
    points.push([41.8, 48.3], [41.73, 44.81], [39.7, 47.2], [39.3, 44.55]);
  return points;
}
