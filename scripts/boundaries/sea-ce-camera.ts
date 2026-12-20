import type { PolityFeature } from "../../src/data/loader";
import nodes from "../../src/data/sea-nodes.json" with { type: "json" };
const targets = new Set([1404, 1782, ...nodes.map((n) => n[1])]);
// Suppress verified edge insertions and weak-map cuts only for the baseline.
export function beforeSeaCE(rows: PolityFeature[]) {
  return rows.map((f) =>
    f.properties.source === "cliopatria" && targets.has(f.properties.row ?? -1)
      ? { ...f, properties: { ...f.properties, row: undefined } }
      : f,
  );
}
