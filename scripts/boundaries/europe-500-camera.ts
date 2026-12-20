import { beforeEastern } from "../../src/data/roman-islands.ts";
import { withoutEurope500Cuts } from "../../src/data/display-cuts.ts";
import { beforeOmissions } from "../../src/data/display-omissions.ts";
import type { PolityFeature } from "../../src/data/loader";
import { europeCEContacts } from "./europe-ce-camera.ts";

export function beforeEurope500(rows: PolityFeature[]) {
  return withoutEurope500Cuts(
    beforeOmissions(
      beforeEastern(
        rows,
        [
          3913, 3914, 3915, 3698, 3699, 910, 881, 888, 890, 891, 894, 895, 902,
          906, 3696, 899, 903,
        ],
      ),
    ),
  );
}
export function europe500Contacts(year: number) {
  const points = [
    ...europeCEContacts.slice(0, 15),
    [38.83, 1.45],
    [39, 16],
    [40.4, 17.1],
    [41.9, 12.5],
    [40.86, 0.8],
    [39, -0.3],
    [37.25, -1.8],
    [61.907, 5.45],
    [57.6, 18.82],
  ];
  if (year >= 705 && year <= 731) points.push([45.1, 6.31], [44.52, 5.6]);
  if (year >= 778 && year <= 921) points.push([35, -0.17], [34.68, 5.98]);
  if (year >= 850 && year <= 946)
    points.push([64.34, -15.45], [66.16, -23.2], [49.28, 1.52], [51.51, -1.42]);
  return points;
}
