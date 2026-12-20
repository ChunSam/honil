import { beforeEastern } from "../../src/data/roman-islands.ts";
import type { PolityFeature } from "../../src/data/loader";
export function beforeEuropeCE(rows: PolityFeature[]) {
  return beforeEastern(
    rows,
    [
      3913, 3914, 3915, 3698, 3699, 910, 881, 888, 890, 891, 894, 895, 902, 906,
      3696,
    ],
  ).map((f) =>
    [1675, 1676].includes(f.properties.row ?? -1)
      ? { ...f, properties: { ...f.properties } }
      : f,
  );
}
export const europeCEContacts = [
  [36.23, 23],
  [37.06, 25.48],
  [37.6, 25.15],
  [37.39, 24.43],
  [37.78, 20.78],
  [37.84, 24.87],
  [38.87, 24.55],
  [39.92, 25.23],
  [38.2, 20.54],
  [37.56, 14],
  [40, 9],
  [42.15, 9.12],
  [39.61, 2.98],
  [39.95, 4.1],
  [42.77, 10.26],
  [46.75, 5.83],
  [38.2, 15.6],
  [41.9, 12.5],
  [40.6, 17.84],
  [44.3, 8.7],
  [45.8, 11.2],
];
