import rules from "../../data-src/display-omissions.json" with { type: "json" };
import type { PolityFeature } from "./loader";
type Props = PolityFeature["properties"];
// Replay source components for comparison even after approval.
const originals = new WeakSet<Props>();
export const isOriginalOmission = (p: Props) => originals.has(p);
export function beforeOmissions(rows: PolityFeature[]) {
  return rows.map((f) => {
    if (!omissionNote(f.properties, true)) return f;
    const properties = { ...f.properties };
    originals.add(properties);
    return { ...f, properties };
  });
}
function previewEnabled() {
  return (
    import.meta.env?.DEV &&
    new URLSearchParams(globalThis.location?.search).has("omissionPreview")
  );
}
export function omissionNote(p: Props, preview = previewEnabled()) {
  if (p.source !== "cliopatria" || p.row === undefined) return;
  return rules.find((r) => {
    const parts: Partial<Record<number, number[]>> = r.parts;
    const entry = parts[p.row!];
    return (
      (r.reviewed || preview) &&
      r.owner === p.id &&
      entry &&
      entry[0] === p.from &&
      entry[1] === p.to &&
      p.from >= r.start &&
      p.to <= r.end
    );
  });
}
export function applyOmissions(
  rows: PolityFeature[],
  preview = previewEnabled(),
) {
  let result = rows;
  for (const [i, f] of rows.entries()) {
    const g = f.geometry;
    if (originals.has(f.properties)) continue;
    if (g.type !== "MultiPolygon" || g.coordinates.length < 2) continue;
    const rule = omissionNote(f.properties, preview);
    if (!rule) continue;
    const parts: Partial<Record<number, number[]>> = rule.parts;
    const entry = parts[f.properties.row!]!;
    if (rule.rings) {
      const start = entry[2],
        indices = entry.slice(3);
      if (
        start < 1 ||
        start + indices.length !== g.coordinates.length ||
        !indices.every((index, k) => {
          const poly = g.coordinates[start + k];
          const target = rule.rings?.[index];
          return (
            poly.length === 1 &&
            target &&
            poly[0].length === target.length &&
            poly[0].every((p, n) => p.join() === target[n].join())
          );
        })
      )
        continue;
      if (result === rows) result = rows.slice();
      result[i] = {
        ...f,
        geometry: { ...g, coordinates: g.coordinates.slice(0, start) },
      };
      continue;
    }
    const j = entry[2],
      part = g.coordinates[j];
    if (part?.length !== 1) continue;
    const ring = part[0],
      n = rule.vertices.length;
    if (ring.length !== n + 1 || ring[0].join() !== ring[n].join()) continue;
    const offset = rule.vertices.findIndex((p) => p.join() === ring[0].join());
    if (
      offset < 0 ||
      !ring.every((p, k) => p.join() === rule.vertices[(offset + k) % n].join())
    )
      continue;
    if (result === rows) result = rows.slice();
    result[i] = {
      ...f,
      geometry: { ...g, coordinates: g.coordinates.filter((_, k) => k !== j) },
    };
  }
  return result;
}
