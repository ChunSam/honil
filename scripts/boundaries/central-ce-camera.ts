import type { PolityFeature } from "../../src/data/loader";
import { beforeOmissions } from "../../src/data/display-omissions.ts";
export function beforeCentralCE(rows: PolityFeature[]) {
  return beforeOmissions(rows).map((f) =>
    f.properties.row === 1685 || f.properties.row === 7219
      ? { ...f, properties: { ...f.properties } }
      : f,
  );
}
export function centralContacts(year: number) {
  if (year >= 1000 && year <= 1499) {
    const points = [
      [41.8, 48.25],
      [45.25, 53.25],
      [40.25, 50.25],
      [44.75, 46.75],
    ];
    if (year >= 1314) points.push([68.44, 51.14], [69.97, 59.6]);
    if (year >= 1429) points.push([69.51, 67.18], [66.64, 69.63]);
    if (year === 1482)
      points.push([57.28, 36.85], [56.88, 36.12], [57.66, 37.46]);
    return points;
  }
  if (year >= 260 && year <= 286) return [[40.75, 49.75]];
  if (year >= 387 && year <= 409) return [[50.98, 83]];
  if (year === 451)
    return [
      [48.6, 11.9],
      [48.32, 10.03],
      [48.52, 13.765],
    ];
  return [];
}
