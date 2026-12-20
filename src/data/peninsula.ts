import anatolia from "../../data-src/anatolian-peninsula.json" with { type: "json" };
import clip, { type Polygon } from "polygon-clipping";
import recipes from "../../data-src/italian-peninsula.json" with { type: "json" };
import type { PolityFeature } from "./loader";
import { keepVertices } from "./roman-islands.ts";
import medieval from "../../data-src/medieval-italian-peninsula.json" with { type: "json" };
import iberia from "../../data-src/iberian-peninsula.json" with { type: "json" };
import later from "../../data-src/medieval-anatolian-peninsula.json" with { type: "json" };
export const medievalAnatolia = later.rules.map((r) => ({
  ...r,
  ring: anatolia.rules[0].ring,
}));
const early = [...recipes.rules, ...anatolia.rules, ...medievalAnatolia];
export const medievalItaly = medieval.rules.map((r) => ({
  ...r,
  ring: recipes.rules[0].ring,
}));
const europe500 = [...medievalItaly, ...iberia.rules];
const allRules = [...early, ...europe500];
const preview = () =>
  Boolean(
    import.meta.env?.DEV &&
    new URLSearchParams(globalThis.location?.search).has("peninsulaPreview"),
  );
export function peninsulaRules(
  p: PolityFeature["properties"],
  draft = preview(),
) {
  if (p.source !== "cliopatria" || p.row == null) return [];
  return allRules.filter(
    (r) =>
      (draft || r.reviewed) &&
      p.id === r.owner &&
      Object.hasOwn(r.parts, p.row!) &&
      p.from >= r.start &&
      p.to <= r.end,
  );
}
export function peninsulaRule(
  p: PolityFeature["properties"],
  draft = preview(),
) {
  return peninsulaRules(p, draft)[0];
}
export function peninsulaVersions(year: number) {
  return allRules
    .filter(
      (r) => (r.reviewed || preview()) && year >= r.start && year <= r.end,
    )
    .map((r) => "coast:" + r.id);
}
export function coastAdditions(
  mask: Polygon,
  original: Polygon,
  others: Polygon[],
  north: number,
  east = Infinity,
  west = -Infinity,
) {
  const shore = new Set(mask[0].map((p) => p.join()));
  return clip
    .difference(mask, original)
    .filter(
      (gap) =>
        gap[0].every(([x, y]) => y < north && x < east && x > west) &&
        gap[0].some((p) => shore.has(p.join())) &&
        !others.some((p) => clip.intersection(p, gap).length),
    );
}
const parts = (f: PolityFeature) =>
  (f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates) as Polygon[];
export function fitPeninsula(
  rows: PolityFeature[],
  draft = preview(),
  pilot = false,
  includeEurope500 = true,
) {
  const initial = fitGroup(rows, draft, pilot, early);
  if (!includeEurope500 || !europe500.some((r) => draft || r.reviewed))
    return initial;
  return fitGroup(initial, draft, pilot, europe500);
}
function fitGroup(
  rows: PolityFeature[],
  draft: boolean,
  pilot: boolean,
  group: typeof allRules,
) {
  return rows.map((f) => {
    const rule = peninsulaRules(f.properties, draft).find((r) =>
      group.includes(r),
    );
    if (!rule) return f;
    const coords = parts(f).slice();
    const j = (rule.parts as Partial<Record<number, number>>)[
      f.properties.row!
    ]!;
    const original = coords[j];
    if (!original) throw Error(rule.id + " missing source polygon");
    const mask = [rule.ring] as Polygon;
    const [w, s, e, n] =
      "east" in rule
        ? ["west" in rule ? rule.west : 25.5, 35.8, rule.east, rule.north]
        : [9, 37, 19, 45];
    const nearby = rows
      .flatMap(parts)
      .filter(
        (p) =>
          p !== original &&
          p[0].some(([x]) => x >= w) &&
          p[0].some(([x]) => x <= e) &&
          p[0].some(([, y]) => y >= s) &&
          p[0].some(([, y]) => y <= n),
      );
    // A historical hold blocks the entire connected gap, without drawing its box.
    if ("hold" in rule && rule.hold) nearby.push(rule.hold as Polygon);
    const gaps = coastAdditions(
      mask,
      original,
      nearby,
      rule.north,
      "east" in rule ? rule.east : undefined,
      "west" in rule ? rule.west : undefined,
    );
    if (!gaps.length) return f;
    let merged = clip.union(original, ...gaps);
    // A trial coastline can cut off slivers from the source component.
    // Keep the production assertion and retry only connected pilot gaps.
    if (pilot && merged.length > 1) {
      const connected = gaps.filter(
        (gap) => clip.union(original, gap).length === 1,
      );
      if (!connected.length) return f;
      merged = clip.union(original, ...connected);
    }
    if (merged.length !== 1) throw Error(rule.id + " disconnected addition");
    coords[j] = merged[0].map((r) => r.reverse());
    coords[j][0] = keepVertices(coords[j][0], original[0]);
    return {
      ...f,
      geometry:
        f.geometry.type === "Polygon"
          ? { ...f.geometry, coordinates: coords[0] }
          : { ...f.geometry, coordinates: coords },
    };
  });
}
