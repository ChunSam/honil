import type { PolityFeature } from "../../src/data/loader";
// Use unmarked mergeFills + restoreBorders only for these five views.
// Leave Tabal intact so the earlier Urartu repair survives.
export function beforeWest(rows: PolityFeature[]) {
  return rows.map((f) =>
    [137, 149].includes(f.properties.row ?? -1)
      ? { ...f, properties: { ...f.properties, row: -1 } }
      : f,
  );
}
