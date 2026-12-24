import type { PolityFeature } from "../../src/data/loader";
export function contactCamera(v: number) {
  if (v === 24) return [38.781813, 37.301951];
  if (v >= 31 && v <= 35) return [47.203167, 38.630908];
  if (v >= 36 && v <= 39) return [45.112686, 34.423787];
}
export function beforeCentral(rows: PolityFeature[]) {
  return rows.map((f) =>
    [138, 258, 326, 337].includes(f.properties.row ?? -1)
      ? { ...f, properties: { ...f.properties, row: -1 } }
      : f,
  );
}
