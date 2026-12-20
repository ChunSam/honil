import { america500Contacts } from "./america-500-camera.ts";
export const america1000Masks = [772];
export function america1000Changed(y: number) {
  return y >= 1450 && y <= 1499;
}
export const america1000Contacts = [
  ...america500Contacts,
  [20.43, -86.88],
  [51.59, -55.53],
  [60.99, -45.42],
  [61.3, -48.38],
  [61.71, -49.17],
  [63.1, -50.72],
  [63.5, -51.33],
  [64.31, -51.4],
  [45.49, -73.68],
  [18.47, -69.9],
  [16.54, -99.12],
  [19.43, -99.13],
];
