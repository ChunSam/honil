import clip, { type Polygon } from "polygon-clipping";
import pockets from "../../data-src/coastal-pockets.json" with { type: "json" };
import { beforeIslandTags, keepVertices } from "./roman-islands.ts";
import type { PolityFeature } from "./loader";
type Rule = (typeof pockets.rules)[number];
const tagged = new WeakMap<PolityFeature["properties"], Rule>();
function preview() {
  return Boolean(
    import.meta.env?.DEV &&
    new URLSearchParams(globalThis.location?.search).has("pocketPreview"),
  );
}
function active(year: number, draft: boolean) {
  return pockets.rules.filter(
    (r) => (draft || r.reviewed) && year >= r.start && year <= r.end,
  );
}
export function pocketVersions(year: number, draft = preview()) {
  return active(year, draft).map((r) => r.id);
}
export function markPockets(
  rows: PolityFeature[],
  original: PolityFeature[],
  year: number,
  draft = preview(),
) {
  const rules = active(year, draft);
  if (!rules.length) return rows;
  return rows.map((f, i) => {
    const p = f.properties;
    if (p.source !== "cliopatria" || p.row == null) return f;
    const matches = rules.filter(
      (r) => p.id === r.owner && r.rows.includes(p.row!),
    );
    if (!matches.length) return f;
    const [first] = matches;
    if (matches.some((t) => t.part !== first.part))
      throw Error("Unexpected source part");
    const rule = { ...first, hashes: matches.flatMap((t) => t.hashes) };
    // Keep metadata on copies already made by markDisplayCuts.
    const properties = original[i].properties === p ? { ...p } : p;
    tagged.set(properties, rule);
    return { ...f, properties };
  });
}
export function fitPockets(rows: PolityFeature[]) {
  return rows.map((f) => {
    const rule = tagged.get(beforeIslandTags(f.properties));
    if (!rule) return f;
    const g = f.geometry;
    const parts = (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates.slice()
    ) as Polygon[];
    const original = parts[rule.part];
    const masks = rule.hashes.map(
      (h) => pockets.masks[h as keyof typeof pockets.masks] as Polygon,
    );
    const result = clip.union(original, ...masks);
    if (result.length !== 1) throw Error(rule.id + " disconnected coast");
    const next = result[0].map((r) => r.reverse());
    next[0] = keepVertices(next[0], original[0]);
    parts[rule.part] = next;
    const geometry =
      g.type === "Polygon"
        ? { ...g, coordinates: parts[0] }
        : { ...g, coordinates: parts };
    return { ...f, geometry };
  });
}
