import { beforeEastern } from "../../src/data/roman-islands.ts";
import { withoutEurope1000Cuts } from "../../src/data/display-cuts.ts";
import type { PolityFeature } from "../../src/data/loader";
export function beforeEurope1000(rows: PolityFeature[]) {
  return withoutEurope1000Cuts(
    beforeEastern(rows, [25, 3913, 3914, 903, 3698, 3699]),
  );
}
export const europe1000Contacts = [
  [39.91, 3.94],
  [37.5, 14],
  [56.86, 35.91],
  [43.42, 4.9],
  [43.31, 6],
  [38.63, 16.4],
  [40.7, 16.95],
  [39.6, 2.89],
  [38.98, 1.42],
  [40.1, 9],
  [64.34, -15.45],
  [66.16, -23.2],
  [63.75, -20.1],
  [37.61, 22.64],
  [41.21, 28.32],
  [40.16, 25.86],
  [37.03, 27.43],
  [57.6, 18.82],
  [49.75, 6.64],
  [47, 8],
  [45.1, 6.31],
  [42.51, 3.1],
  [44.3, 8.5],
  [43.32, 3.52],
];
