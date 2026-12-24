import { beforeEastern } from "../../src/data/roman-islands.ts";
import { africa500Contacts } from "./africa-500-camera.ts";
export const africa1000Masks = [
  880, 3281, 3693, 3686, 868, 875, 3690, 3692, 3688, 876, 3689, 3691,
];
export const africa1000Contacts = [
  ...africa500Contacts,
  [28.14, -17.19],
  [32.75, -16.98],
  [15.1, -23.63],
  [14.92, -24.35],
  [27.74, -18.01],
  [28.33, -14.1],
  [29, -13.62],
  [27.95, -15.6],
  [28.32, -16.57],
  [28.65, -17.86],
  [0.25, 6.62],
  [-5.9, 12.7],
];
export function africa1000Changed(y: number) {
  return (
    (y >= 1139 && y <= 1278) ||
    (y >= 1305 && y <= 1384) ||
    (y >= 1407 && y <= 1499)
  );
}
export function beforeAfrica1000(rows: Parameters<typeof beforeEastern>[0]) {
  return beforeEastern(rows, africa1000Masks);
}
