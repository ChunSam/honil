import clip, { type MultiPolygon } from "polygon-clipping";
import built from "./source-fragments.json" with { type: "json" };
import type { PolityFeature } from "./loader";

// Small pieces that the source gives to a country which never held them.
// Each entry is [piece index in the source row, extent, new owner or null].
export type FragmentRule = {
  id: string;
  owner: string;
  reviewed: boolean;
  note_ko?: string;
  sources?: string[];
  rows: Record<string, [number, string, string | null][]>;
};
let rules = built as unknown as FragmentRule[];
let preview = import.meta.env?.VITE_FRAGMENT_PREVIEW === "1";
let cache = new WeakMap<PolityFeature[], PolityFeature[]>();
export function setFragments(
  next = built as unknown as FragmentRule[],
  drafts = false,
) {
  rules = next;
  preview = drafts;
  cache = new WeakMap();
}

export const fragmentKey = (ring: number[][]) =>
  [Math.min, Math.max]
    .flatMap((f) => [0, 1].map((i) => f(...ring.map((p) => p[i]))))
    .map((v) => Math.round(v * 1e3))
    .join();

const parts = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
const withParts = (f: PolityFeature, list: MultiPolygon): PolityFeature => ({
  ...f,
  geometry:
    list.length === 1
      ? { type: "Polygon", coordinates: list[0] }
      : { type: "MultiPolygon", coordinates: list },
});

const ruleFor = ({ id, row, source }: PolityFeature["properties"]) =>
  source === "cliopatria" && row !== undefined
    ? rules.find(
        (r) => (r.reviewed || preview) && r.owner === id && r.rows[row],
      )
    : undefined;
export const fragmentNote = ruleFor;

// Run on source rows, before borders are rounded or shores are fitted.
export function applyFragments(rows: PolityFeature[]) {
  const known = cache.get(rows);
  if (known) return known;
  let result = rows;
  for (const [i, f] of rows.entries()) {
    const rule = ruleFor(f.properties);
    if (!rule) continue;
    const list = rule.rows[f.properties.row!],
      from = parts(f);
    // A changed source must not lose the wrong piece.
    if (
      !list.every(([n, key]) => from[n] && fragmentKey(from[n][0]) === key) ||
      list.length >= from.length
    )
      continue;
    const gone = new Set(list.map(([n]) => n));
    if (result === rows) result = rows.slice();
    result[i] = withParts(
      f,
      from.filter((_, n) => !gone.has(n)),
    );
    const given = new Map<string, MultiPolygon>();
    for (const [n, , to] of list)
      if (to) given.set(to, [...(given.get(to) ?? []), from[n]]);
    for (const [to, polys] of given) {
      const k = result.findIndex(
        (r) => r.properties.id === to && r.properties.source === "cliopatria",
      );
      if (k < 0) continue;
      // Join only the parts in reach, and keep the others as they are.
      const all = parts(result[k]);
      const near = all.filter((p) => polys.some((q) => meets(p[0], q[0])));
      // The library winds the other way round from the source.
      const joined = clip
        .union(near, polys)
        .map((p) => p.map((r) => r.slice().reverse()));
      result[k] = withParts(result[k], [
        ...all.filter((p) => !near.includes(p)),
        ...joined,
      ]);
    }
  }
  cache.set(rows, result);
  return result;
}

function meets(a: number[][], b: number[][]) {
  const box = (r: number[][]) => {
    let w = Infinity,
      s = Infinity,
      e = -Infinity,
      n = -Infinity;
    for (const [x, y] of r) {
      if (x < w) w = x;
      if (x > e) e = x;
      if (y < s) s = y;
      if (y > n) n = y;
    }
    return [w, s, e, n];
  };
  const p = box(a),
    q = box(b);
  return p[0] <= q[2] && p[2] >= q[0] && p[1] <= q[3] && p[3] >= q[1];
}
