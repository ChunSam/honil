import clip, { type MultiPolygon, type Ring } from "polygon-clipping";
import built from "./source-fragments.json" with { type: "json" };
import type { PolityFeature } from "./loader";
import { holds, innerPoint, pinched } from "./inner-point.ts";
import { ringBox, sameCoordinates } from "./ring-box.ts";

// Small pieces that the source gives to a country which never held them, or
// not in those years. Each entry is [piece index in the source row, extent,
// new owner or null, first year, last year]. The years default to the row's.
export type FragmentEntry = [
  number,
  string,
  string | null,
  (number | null)?,
  (number | null)?,
];
export type FragmentRule = {
  id: string;
  owners: string[];
  reviewed: boolean;
  note_ko?: string;
  sources?: { title: string; url: string }[];
  rows: Record<string, FragmentEntry[]>;
  // A country of the same source that has no row in these years.
  polity?: PolityFeature["properties"];
  land?: { start: number; end: number; geometry: MultiPolygon };
  // A country drawn whole again, in place of the rows of these ids.
  whole?: {
    ids: string[];
    start: number;
    end: number;
    polity: PolityFeature["properties"];
    geometry: MultiPolygon;
  }[];
  // Cells that the source leaves blank between its countries.
  fills?: {
    to: string;
    start: number;
    end: number;
    ring: Ring;
    // Land that need not touch its owner, such as a separate coast.
    apart?: true;
  }[];
  // Stays with the owner when the piece around it moves.
  island?: Ring;
  // A town drawn far too large. Its cells go to the land around.
  zone?: {
    pieces: ZonePiece[];
    // A speck that stays with the holder, or only with the countries in seats.
    seat?: Ring;
    seats?: string[];
  };
};
export type ZonePiece = {
  id: string;
  key: string;
  to: string | null;
  start: number;
  end: number;
};
let rules = built as unknown as FragmentRule[];
let preview = import.meta.env?.VITE_FRAGMENT_PREVIEW === "1";
let cache = new WeakMap<PolityFeature[], Map<string, PolityFeature[]>>();
export function setFragments(
  next = built as unknown as FragmentRule[],
  drafts = false,
) {
  rules = next;
  preview = drafts;
  cache = new WeakMap();
  joins.clear();
}
const shown = () => rules.filter((r) => r.reviewed || preview);
const inYears = (
  start: number | null | undefined,
  end: number | null | undefined,
  year: number,
) => (start ?? -Infinity) <= year && year <= (end ?? Infinity);

// Names each span of years between two changes of these rules.
export function fragmentVersions(year: number) {
  const cuts = new Set<number>();
  for (const { rows, land, whole = [], fills = [], zone } of shown()) {
    const spans = [
      ...Object.values(rows).flatMap((l) => l.map(([, , , a, b]) => [a, b])),
      land ? [land.start, land.end] : [],
      ...[...whole, ...fills].map((f) => [f.start, f.end]),
      ...(zone?.pieces ?? []).map((p) => [p.start, p.end]),
    ];
    for (const [a, b] of spans) {
      if (a != null) cuts.add(a);
      if (b != null) cuts.add(b + 1);
    }
  }
  const passed = [...cuts].filter((y) => y <= year).length;
  return passed ? ["fragments:" + passed] : [];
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

const entries = (
  r: FragmentRule,
  { id, row, source }: PolityFeature["properties"],
  year: number,
) =>
  source === "cliopatria" && row !== undefined && r.owners.includes(id)
    ? (r.rows[row] ?? []).filter(([, , , a, b]) => inYears(a, b, year))
    : [];
// The rules that changed this outline, for the panel.
export const fragmentNotes = ({ fragments }: PolityFeature["properties"]) =>
  rules.filter((r) => fragments?.includes(r.id));
const noted = (f: PolityFeature, { id }: FragmentRule): PolityFeature => ({
  ...f,
  properties: {
    ...f.properties,
    fragments: [...new Set([...(f.properties.fragments ?? []), id])],
  },
});

const unwind = (list: MultiPolygon) =>
  // The library winds the other way round from the source.
  list.map((p) => p.map((r) => r.slice().reverse()));

// The number of the first old piece that each grown piece overlaps, or -1.
// An overlay sweep of two whole coasts answers that slowly. A union holds
// every old piece in just one of its own, so one inner point tells which.
export function origins(near: MultiPolygon, grown: MultiPolygon, cut?: Ring) {
  const homes = near.map((p) => {
    const point = innerPoint(p);
    return point && grown.find((g) => holds(g, point));
  });
  // The cut or a ring that touches itself can leave a piece in several.
  const single = near.map(
    (p, i) => homes[i] && !(cut && meets(p[0], cut)) && !pinched(p),
  );
  return grown.map((g) =>
    near.findIndex(
      (p, i) =>
        homes[i] === g ||
        (!single[i] && meets(p[0], g[0]) && clip.intersection(p, g).length > 0),
    ),
  );
}

// Neighbouring years mostly join the same outlines, so keep the last join of
// each rule and country.
type Join = {
  near: MultiPolygon;
  added: MultiPolygon;
  grown: MultiPolygon;
  from: number[];
};
const joins = new Map<string, Join>();

// Later island rules find a piece by its position in the outline, so a grown
// piece takes the place of the first piece it holds. New land goes last.
function join(
  name: string,
  all: MultiPolygon,
  near: MultiPolygon,
  added: MultiPolygon,
  cut?: Ring,
) {
  let known = joins.get(name);
  if (
    !known ||
    !sameCoordinates(known.near, near) ||
    !sameCoordinates(known.added, added)
  ) {
    const whole = clip.union(near, added);
    const grown = unwind(cut ? clip.difference(whole, [cut]) : whole);
    known = { near, added, grown, from: origins(near, grown, cut) };
    joins.set(name, known);
  }
  const { grown, from } = known;
  return [
    ...all.flatMap((p) => {
      const i = near.indexOf(p);
      return i < 0 ? [p] : grown.filter((_, k) => from[k] === i);
    }),
    ...grown.filter((_, k) => from[k] < 0),
  ];
}

// Run on source rows, before borders are rounded or shores are fitted.
export function applyFragments(source: PolityFeature[], year: number) {
  const version = fragmentVersions(year).join();
  let versions = cache.get(source);
  if (!versions) cache.set(source, (versions = new Map()));
  const known = versions.get(version);
  if (known) return known;
  // The other rules are pinned to the restored countries.
  const rows = restored(source, year);
  let result = rows;
  const edit = () => (result === rows ? (result = rows.slice()) : result);
  // Read the pinned pieces from the source row, whatever another rule took.
  const gone = new Map<number, Set<number>>();
  const kept = new Map<number, MultiPolygon>();
  for (const rule of shown()) {
    const given = new Map<string, Map<string, MultiPolygon[number]>>();
    for (const [i, f] of rows.entries()) {
      const list = entries(rule, f.properties, year);
      if (!list.length) continue;
      const from = parts(f);
      // A changed source must not lose the wrong piece.
      if (!list.every(([n, key]) => from[n] && fragmentKey(from[n][0]) === key))
        continue;
      const lost = gone.get(i) ?? new Set<number>();
      gone.set(i, lost);
      edit()[i] = noted(result[i], rule);
      for (const [n, key, to] of list) {
        lost.add(n);
        // A group and its member hold the same piece. Give it once.
        if (to) given.set(to, (given.get(to) ?? new Map()).set(key, from[n]));
      }
      if (rule.island) kept.set(i, [...(kept.get(i) ?? []), [rule.island]]);
    }
    for (const [to, found] of given) {
      const polys = [...found.values()];
      const k = result.findIndex(
        (r) => r.properties.id === to && r.properties.source === "cliopatria",
      );
      if (k < 0) {
        if (rule.polity?.id === to)
          edit().push(noted(continued(rule.polity, polys), rule));
        continue;
      }
      // Join only the parts in reach, and keep the others as they are.
      const all = parts(result[k]);
      const near = all.filter((p) => polys.some((q) => meets(p[0], q[0])));
      edit()[k] = withParts(
        noted(result[k], rule),
        join(`${rule.id}|${to}`, all, near, polys, rule.island),
      );
    }
    const blank = new Map<string, NonNullable<FragmentRule["fills"]>>();
    for (const cell of rule.fills ?? [])
      if (inYears(cell.start, cell.end, year))
        blank.set(cell.to, [...(blank.get(cell.to) ?? []), cell]);
    for (const [to, cells] of blank)
      for (const [k, f] of result.entries()) {
        if (f.properties.id !== to || f.properties.source !== "cliopatria")
          continue;
        const all = parts(f);
        const mine = cells.filter(
          (c) => c.apart || all.some((p) => borders(p, c.ring)),
        );
        if (!mine.length) continue;
        const near = all.filter((p) => mine.some((c) => borders(p, c.ring)));
        const added = mine.map((c) => [c.ring]);
        edit()[k] = withParts(
          noted(result[k], rule),
          join(`${rule.id}|fill|${to}|${f.properties.row}`, all, near, added),
        );
      }
    const { polity, land } = rule;
    if (polity) {
      // A partial map without its neighbours does not cover that place.
      if (
        land &&
        inYears(land.start, land.end, year) &&
        rows.some((f) =>
          parts(f).some((p) => land.geometry.some((q) => meets(p[0], q[0]))),
        )
      )
        edit().push(noted(continued(polity, land.geometry), rule));
      // Other periods of the country tell its whole span as well.
      for (const [i, f] of result.entries())
        if (f.properties.id === polity.id && f.properties.row !== polity.row)
          edit()[i] = {
            ...f,
            properties: {
              ...f.properties,
              polityFrom: polity.polityFrom,
              polityTo: polity.polityTo,
            },
          };
    }
  }
  for (const [i, lost] of gone) {
    // A receiving row can lose pieces too, so match them by identity.
    const source = parts(rows[i]);
    const taken = new Set([...lost].map((n) => source[n]));
    edit()[i] = withParts(result[i], [
      ...parts(result[i]).filter((p) => !taken.has(p)),
      ...(kept.get(i) ?? []),
    ]);
  }
  for (const rule of shown())
    if (rule.zone) result = clearZone(result, rule, rule.zone, year);
  // A misplaced piece can be all that the source draws of a country.
  if (result !== rows) result = result.filter((f) => parts(f).length);
  versions.set(version, result);
  return result;
}

function restored(rows: PolityFeature[], year: number) {
  let result = rows;
  for (const rule of shown())
    for (const { ids, start, end, polity, geometry } of rule.whole ?? []) {
      if (!inYears(start, end, year)) continue;
      const old = (f: PolityFeature) =>
        f.properties.source === "cliopatria" && ids.includes(f.properties.id);
      const first = result.findIndex(old);
      if (first < 0) continue;
      const whole = noted(
        continued({ ...polity, from: start, to: end }, geometry),
        rule,
      );
      result = result.flatMap((f, i) =>
        i === first ? [whole] : old(f) ? [] : [f],
      );
    }
  return result;
}

function clearZone(
  rows: PolityFeature[],
  rule: FragmentRule,
  { pieces, seat, seats }: NonNullable<FragmentRule["zone"]>,
  year: number,
) {
  const active = pieces.filter((p) => inYears(p.start, p.end, year));
  if (!active.length) return rows;
  const result = rows.slice();
  let changed = false;
  // A group and its member hold the same piece. Give it once.
  const given = new Map<string, Map<string, MultiPolygon[number]>>();
  for (const [i, f] of rows.entries()) {
    if (f.properties.source !== "cliopatria") continue;
    const mine = active.filter((p) => p.id === f.properties.id);
    if (!mine.length) continue;
    let keeps = !!seat && (!seats || seats.includes(f.properties.id));
    let found = false;
    const left = parts(f).flatMap((p) => {
      const key = fragmentKey(p[0]);
      const piece = mine.find((m) => m.key === key);
      if (!piece) return [p];
      found = true;
      if (piece.to)
        given.set(piece.to, (given.get(piece.to) ?? new Map()).set(key, p));
      if (!keeps) return [];
      // The speck takes the place of the piece in the outline.
      keeps = false;
      return [[seat!]];
    });
    changed ||= found;
    // A zone is explained at its marker, other rules in the panel.
    if (found) result[i] = withParts(rule.note_ko ? noted(f, rule) : f, left);
  }
  // An unchanged state must stay the same object.
  if (!changed) return rows;
  for (const [to, found] of given) {
    const k = result.findIndex(
      (f) =>
        f.properties.id === to &&
        f.properties.source === "cliopatria" &&
        !f.properties.group,
    );
    if (k < 0) continue;
    const polys = [...found.values()],
      all = parts(result[k]);
    const near = all.filter((p) => polys.some((q) => meets(p[0], q[0])));
    result[k] = withParts(
      result[k],
      join(`${rule.id}|zone|${to}`, all, near, polys, seat),
    );
  }
  return result;
}

const continued = (
  polity: PolityFeature["properties"],
  list: MultiPolygon,
): PolityFeature =>
  withParts(
    {
      type: "Feature",
      properties: { ...polity },
      geometry: { type: "MultiPolygon", coordinates: [] },
    },
    list,
  );

// The cell was cut from the source, so an owner beside it holds two corners.
export function borders(poly: MultiPolygon[number], cell: Ring) {
  if (!meets(poly[0], cell)) return false;
  let held = 0;
  for (const [x, y] of cell.slice(1))
    if (
      poly.some((ring) =>
        ring.some((q, i) => {
          if (!i) return false;
          const [a, b] = ring[i - 1],
            [c, d] = q;
          if (
            x < Math.min(a, c) - 1e-9 ||
            x > Math.max(a, c) + 1e-9 ||
            y < Math.min(b, d) - 1e-9 ||
            y > Math.max(b, d) + 1e-9
          )
            return false;
          const cross = (c - a) * (y - b) - (d - b) * (x - a);
          return Math.abs(cross) <= 1e-9 * Math.hypot(c - a, d - b);
        }),
      )
    )
      held++;
  return held > 1;
}

function meets(a: number[][], b: number[][]) {
  const p = ringBox(a),
    q = ringBox(b);
  return p[0] <= q[2] && p[2] >= q[0] && p[1] <= q[3] && p[3] >= q[1];
}
