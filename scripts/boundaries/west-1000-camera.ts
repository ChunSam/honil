import { beforeEastern } from "../../src/data/roman-islands.ts";
import { withoutWestern1000 } from "../../src/data/display-cuts.ts";
import type { PolityFeature } from "../../src/data/loader";
import { west500Contacts } from "./west-500-camera.ts";
export function beforeWest1000(rows: PolityFeature[]) {
  return withoutWestern1000(
    beforeEastern(rows, [3911, 3912, 43, 884, 892, 3694, 3697, 893, 907]),
  );
}
export const west1000Contacts = [
  ...west500Contacts(999),
  [37.61, 22.64],
  [41.21, 28.32],
  [40.16, 25.86],
  [37.03, 27.43],
  [30.48, 49.04],
  [35, 57.78],
  [39.74, 49.23],
  [36.7, 28],
  [38, 27],
];
