import outer from "../../data-src/outer-1500-islands.json" with { type: "json" };
import modernEast from "../../data-src/east-1500-islands.json" with { type: "json" };
import cozumel from "../../data-src/cozumel-islands.json" with { type: "json" };
import atlantic from "../../data-src/atlantic-1000-islands.json" with { type: "json" };
import africa from "../../data-src/africa-1000-islands.json" with { type: "json" };
import maritime from "../../data-src/maritime-islands.json" with { type: "json" };
import insular from "../../data-src/insular-japan-islands.json" with { type: "json" };
import straits from "../../data-src/straits-islands.json" with { type: "json" };
import later from "../../data-src/later-asian-islands.json" with { type: "json" };
import djerba from "../../data-src/byzantine-djerba-islands.json" with { type: "json" };
import medievalMalta from "../../data-src/byzantine-maltese-islands.json" with { type: "json" };
import pityusic from "../../data-src/pityusic-islands.json" with { type: "json" };
import europe500 from "../../data-src/medieval-europe-islands.json" with { type: "json" };
import samos from "../../data-src/samos-islands.json" with { type: "json" };
import levant from "../../data-src/levant-islands.json" with { type: "json" };
import bali from "../../data-src/bali-islands.json" with { type: "json" };
import goryeo from "../../data-src/goryeo-islands.json" with { type: "json" };
import korean from "../../data-src/korean-islands.json" with { type: "json" };
import offshore from "../../data-src/offshore-islands.json" with { type: "json" };
import archipelago from "../../data-src/archipelago-islands.json" with { type: "json" };
import japan from "../../data-src/japan-islands.json" with { type: "json" };
import southern from "../../data-src/southern-islands.json" with { type: "json" };
import jeju from "../../data-src/jeju-islands.json" with { type: "json" };
import medieval from "../../data-src/medieval-islands.json" with { type: "json" };
import tunisian from "../../data-src/tunisian-islands.json" with { type: "json" };
import maltese from "../../data-src/maltese-islands.json" with { type: "json" };
import greek from "../../data-src/greek-islands.json" with { type: "json" };
import italian from "../../data-src/italian-balearic-islands.json" with { type: "json" };
import aegean from "../../data-src/aegean-islands.json" with { type: "json" };
import mediterranean from "../../data-src/mediterranean-islands.json" with { type: "json" };
import lanka from "../../data-src/lanka-islands.json" with { type: "json" };
import dongshan from "../../data-src/dongshan-islands.json" with { type: "json" };
import pacific from "../../data-src/east-asia-islands.json" with { type: "json" };
import gozo from "../../data-src/gozo-islands.json" with { type: "json" };
import malta from "../../data-src/malta-islands.json" with { type: "json" };
import eastern from "../../data-src/eastern-islands.json" with { type: "json" };
import clip, { type Polygon } from "polygon-clipping";
import pinned from "../../data-src/roman-islands.json" with { type: "json" };
import type { PolityFeature } from "./loader";
type Props = PolityFeature["properties"];
type Rule = (typeof pinned.rules)[number];
// Island selection clones properties. Keep the pre-island identity so other
// display rules can still find their own metadata in both comparison modes.
const original = new WeakMap<Props, Props>();
export const beforeIslandTags = (p: Props) => original.get(p) ?? p;
function copyForIslands(p: Props) {
  const copy = { ...p };
  original.set(copy, beforeIslandTags(p));
  return copy;
}
const marks = new WeakMap<Props, Rule[]>();
export const romanNotes = (p: Props) => marks.get(p) ?? [];
export const romanCoastSource = pinned.coast;
export function markRomanIslands(
  rows: PolityFeature[],
  year: number,
  preview = false,
) {
  if (year < -239 || year >= 0) return rows;
  const i = rows.findIndex(
    ({ properties: p }) =>
      p.source === "cliopatria" && p.id === (year < -31 ? "Q17167" : "Q2277"),
  );
  if (i < 0) return rows;
  const f = rows[i],
    rules = pinned.rules.filter(
      (r) =>
        (preview || r.reviewed) &&
        year >= r.start &&
        year <= r.end &&
        Object.hasOwn(r.parts, f.properties.row ?? -1),
    );
  if (!rules.length) return rows;
  const result = rows.slice(),
    properties = copyForIslands(f.properties);
  marks.set(properties, rules);
  result[i] = { ...f, properties };
  return result;
}
const existing = [
  ...cozumel.rules,
  ...eastern.rules,
  ...malta.rules,
  ...gozo.rules,
  ...pacific.rules,
  ...medieval.rules,
  ...jeju.rules,
  ...southern.rules,
  ...japan.rules,
  ...archipelago.rules,
  ...offshore.rules,
  ...korean.rules,
  ...goryeo.rules,
  ...bali.rules,
  ...dongshan.rules,
  ...lanka.rules,
  ...levant.rules,
  ...europe500.rules,
  ...samos.rules,
  ...pityusic.rules,
  ...mediterranean.rules,
  ...aegean.rules,
  ...italian.rules,
  ...greek.rules,
  ...maltese.rules,
  ...medievalMalta.rules,
  ...tunisian.rules,
  ...djerba.rules,
];
// Reuse the reviewed physical masks. Each later assignment has its own gate.
const continuations = [
  ...modernEast.rules,
  ...later.rules,
  ...straits.rules,
  ...africa.rules,
].map((r) => {
  const mask = existing.find(
    (m) => m.index === r.index && m.sha256 === r.sha256 && m.reviewed,
  );
  if (!mask) {
    const matched = insular.rules.find(
      (t) => t.index === r.index && t.sha256 === r.sha256 && t.reviewed,
    );
    if (!matched) throw Error(r.id + " missing pinned island");
    return {
      ...r,
      ring: insular.masks[String(matched.index) as keyof typeof insular.masks],
    };
  }
  return { ...r, ring: mask.ring };
});
import lateAegean from "../../data-src/medieval-aegean-islands.json" with { type: "json" };
import euro from "../../data-src/europe-1000-islands.json" with { type: "json" };
const outerRules = outer.rules.map((r) => ({
  ...r,
  ring: outer.masks[String(r.index) as keyof typeof outer.masks],
}));
const regional = [
  ...outerRules,
  ...atlantic.rules.map((r) => ({
    ...r,
    ring: atlantic.masks[String(r.index) as keyof typeof atlantic.masks],
  })),

  ...euro.rules.map((r) => ({
    ...r,
    ring: euro.masks[String(r.index) as keyof typeof euro.masks],
  })),
  ...lateAegean.rules.map((r) => ({
    ...r,
    ring: lateAegean.masks[String(r.index) as keyof typeof lateAegean.masks],
  })),
  ...existing,
  ...continuations,
  ...maritime.rules.map((r) => ({
    ...r,
    ring: maritime.masks[String(r.index) as keyof typeof maritime.masks],
  })),
  ...insular.rules.map((r) => ({
    ...r,
    ring: insular.masks[String(r.index) as keyof typeof insular.masks],
  })),
];
const supplements = new Set(
  [...outerRules, ...continuations, ...lateAegean.rules]
    .filter((r) => Object.values(r.parts).includes(-1))
    .map((r) => r.id),
);
const overlayKeys = new Set(
  [...outerRules, ...goryeo.rules, ...continuations].flatMap((r) =>
    Object.keys(r.parts).filter((key) => !/^\d+$/.test(key)),
  ),
);
export function islandVersions(year: number, preview = false) {
  return [...pinned.rules, ...regional]
    .filter((r) => (r.reviewed || preview) && year >= r.start && year <= r.end)
    .map((r) => "island:" + r.id);
}
const east = new WeakMap<Props, typeof regional>();
// A later tagging pass must keep the notes of the passes before it.
export function retagIslands(p: Props) {
  const copy = copyForIslands(p);
  if (marks.has(p)) marks.set(copy, romanNotes(p));
  if (east.has(p)) east.set(copy, easternNotes(p));
  return copy;
}
export const easternNotes = (p: Props) => east.get(p) ?? [];
function sourceKey(p: Props) {
  if (p.source === "cliopatria") return p.row;
  if (p.source === "overlay" && p.overlayId && overlayKeys.has(p.overlayId))
    return p.overlayId;
  return undefined;
}
export function markOuterIslands(
  rows: PolityFeature[],
  year: number,
  preview = false,
) {
  if (year < 1500 || year > 1799) return rows;
  return markEasternIslands(rows, year, preview, true);
}
export function markEasternIslands(
  rows: PolityFeature[],
  year: number,
  preview = false,
  outerOnly = false,
) {
  if (year < -291 || year === 0 || year > 1799) return rows;
  const active = regional.filter(
    (r) =>
      r.id.startsWith("outer-east-") === outerOnly &&
      (preview || r.reviewed) &&
      year >= r.start &&
      year <= r.end,
  );
  if (!active.length) return rows;
  let result: PolityFeature[] | undefined;
  rows.forEach((f, i) => {
    const p = f.properties;
    const key = sourceKey(p);
    if (key === undefined || year < p.from || year > p.to) return;
    const selected = active.filter(
      (r) => r.owner === p.id && Object.hasOwn(r.parts, key),
    );
    if (!selected.length) return;
    const properties = copyForIslands(p);
    east.set(
      properties,
      outerOnly ? [...easternNotes(p), ...selected] : selected,
    );
    if (marks.has(p)) marks.set(properties, romanNotes(p));
    result ??= rows.slice();
    result[i] = { ...f, properties };
  });
  return result ?? rows;
}
export function shiftIslandParts(p: Props, count: number) {
  const next = { ...p, ryukyuOffset: count };
  if (east.has(p)) east.set(next, easternNotes(p));
  return next;
}
export function beforeMalta(rows: PolityFeature[]) {
  return stripEastern(rows, [880, 3281]);
}
export function beforeEastern(rows: PolityFeature[], indices?: number[]) {
  return stripEastern(rows, indices);
}
export function beforeLanka(rows: PolityFeature[]) {
  return stripEastern(rows, [3890]);
}
export function beforeWestCE(rows: PolityFeature[]) {
  return stripEastern(rows, [3911, 3912, ...aegean.rules.map((r) => r.index)]);
}
export function beforeDongshan(rows: PolityFeature[]) {
  return stripEastern(rows, [1438]);
}
export function beforeGozo(rows: PolityFeature[]) {
  return stripEastern(rows, [3281]);
}
function stripEastern(rows: PolityFeature[], remove?: number[]) {
  return rows.map((f) => {
    if (
      !east.has(f.properties) ||
      (remove &&
        !easternNotes(f.properties).some((r) => remove.includes(r.index)))
    )
      return f;
    const properties = copyForIslands(f.properties);
    if (remove)
      east.set(
        properties,
        easternNotes(f.properties).filter((r) => !remove.includes(r.index)),
      );
    if (marks.has(f.properties))
      marks.set(properties, romanNotes(f.properties));
    return { ...f, properties };
  });
}
// Union drops intermediate vertices on straight runs. Preserve their original
// order because projection onto the globe depends on the subdivision.
export function keepVertices(ring: Polygon[number], source: Polygon[number]) {
  const n = source.length - 1;
  const positions = new Map(source.slice(0, n).map((p, i) => [p.join(), i]));
  return ring.flatMap((b, i) => {
    if (!i) return [b];
    const a = ring[i - 1],
      start = positions.get(a.join()),
      end = positions.get(b.join());
    if (start === undefined || end === undefined) return [b];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      length = Math.hypot(dx, dy);
    const extra: Polygon[number] = [];
    let previous = 0;
    for (let k = (start + 1) % n; k !== end; k = (k + 1) % n) {
      const p = source[k],
        x = p[0] - a[0],
        y = p[1] - a[1],
        along = dx * x + dy * y;
      if (
        along <= previous ||
        along >= length * length ||
        Math.abs(dx * y - dy * x) > 1e-12 * length
      )
        return [b];
      previous = along;
      extra.push(p);
    }
    return [...extra, b];
  });
}
// Accept whole coastal pockets only. Never slice a gap along a latitude.
export function honshuGaps(
  land: Polygon,
  original: Polygon,
  row: number,
  exclude = false,
) {
  const coast = new Set(land[0].map((p) => p.join()));
  return clip.difference(land, original).filter(([ring]) => {
    const x = ring.map((p) => p[0]),
      y = ring.map((p) => p[1]);
    return (
      exclude !==
      ((row >= 4996 || Math.max(...y) < 38.5) &&
        Math.max(...x) - Math.min(...x) < 0.5 &&
        Math.max(...y) - Math.min(...y) < 0.5 &&
        ring.some((p) => coast.has(p.join())))
    );
  });
}
// With fitted, the general coast fit ran first and can already have reached an
// added island across a narrow strait. Join the island to that piece.
export function fitRomanIslands(rows: PolityFeature[], fitted = false) {
  return rows.map((f) => {
    const rules = [...romanNotes(f.properties), ...easternNotes(f.properties)];
    if (!rules.length) return f;
    const coordinates =
      f.geometry.type === "Polygon"
        ? [f.geometry.coordinates]
        : f.geometry.coordinates.slice();
    for (const rule of rules) {
      let j = (rule.parts as Record<string, number>)[sourceKey(f.properties)!];
      if (j >= 0) j -= f.properties.ryukyuOffset ?? 0;
      const land = [rule.ring] as Polygon;
      // Silla and Joseon overlays can reorder Tang and Ming components during loading.
      // Only accept a unique intersection within this approved owner and row.
      if (
        [1050, 1371, 1438, 3891].includes(rule.index) &&
        "owner" in rule &&
        (rule.owner === "Q9683" || rule.owner === "Q9903")
      ) {
        const matches = coordinates.flatMap((p, i) =>
          clip.intersection(p as Polygon, land).length ? [i] : [],
        );
        if (matches.length !== 1)
          throw Error(rule.id + " expected exactly one source component");
        j = matches[0];
      }
      const original = coordinates[j] as Polygon;
      if (
        (supplements.has(rule.id) ||
          [3281, 878, 1787, 3280].includes(rule.index) ||
          archipelago.rules.some((r) => r.id === rule.id) ||
          offshore.rules.some((r) => r.id === rule.id) ||
          pityusic.rules.some((r) => r.id === rule.id) ||
          samos.rules.some((r) => r.id === rule.id) ||
          goryeo.rules.some((r) => r.id === rule.id)) &&
        j === -1
      ) {
        const met = coordinates.filter(
          (p) => clip.intersection(p as Polygon, land).length,
        ) as Polygon[];
        if (met.length) {
          if (!fitted) throw Error(rule.id + " overlaps an existing component");
          const old = met.flat();
          const whole = clip
            .union(land, ...met)
            .map((part) =>
              part.map((ring) =>
                old.reduce((r, s) => keepVertices(r, s), [...ring].reverse()),
              ),
            );
          // Other rules find their piece by position, so keep every place.
          coordinates[coordinates.indexOf(met[0])] = whole[0];
          coordinates.push(...whole.slice(1));
          for (const part of met.slice(1))
            coordinates.splice(coordinates.indexOf(part), 1);
          continue;
        }
        // Natural Earth exterior rings already wind clockwise for d3-geo.
        coordinates.push([rule.ring.slice()]);
        continue;
      }
      if (!original || !clip.intersection(original, land).length)
        throw Error(rule.id + " lost its source component");
      // The Bali source polygon crosses the strait onto Java. Union would
      // retain that spill. Pin only this reviewed single-part display.
      if (
        bali.rules.some((r) => r.id === rule.id) ||
        (rule.index === 6797 && "owner" in rule && rule.owner === "Q12491027")
      ) {
        if (j !== 0 || coordinates.length !== 1 || original.length !== 1)
          throw Error(rule.id + " changed source");
        coordinates[j] = [rule.ring.slice()];
        continue;
      }
      const result =
        rule.index === 16
          ? clip.difference(
              clip.union(original, land),
              ...honshuGaps(land, original, f.properties.row!, true),
            )
          : clip.union(original, land);
      if (result.length !== 1) throw Error(rule.id + " unexpected split");
      coordinates[j] = result[0].map((r) => r.reverse());
      if (
        rule.id.startsWith("med-sicily-") ||
        rule.id.startsWith("eucoast-") ||
        [
          346, 348, 349, 677, 1048, 16, 1055, 3744, 1371, 1438, 3890, 15, 1059,
          1062, 3386, 1065, 1061, 1067,
        ].includes(rule.index)
      )
        coordinates[j][0] = keepVertices(result[0][0], original[0]);
    }
    if (f.geometry.type === "Polygon" && coordinates.length === 1) {
      return { ...f, geometry: { ...f.geometry, coordinates: coordinates[0] } };
    }
    return {
      ...f,
      geometry: { ...f.geometry, type: "MultiPolygon" as const, coordinates },
    };
  });
}
