import { touchesFitPeriod } from "./fit-periods.ts";
import type { Epoch } from "./epochs";
import type { PolityFeature } from "./loader";
import { joinParts } from "./join-parts.ts";
import { retagIslands } from "./roman-islands.ts";

type Props = PolityFeature["properties"];
export type IslandGroups = {
  coast: string;
  groups: {
    id: string;
    name_ko: string;
    sources: string[];
    confidence: number;
    reviewed: boolean;
    // Replaces the general sentence in the panel.
    note_ko?: string;
    spans: {
      from: number;
      to: number;
      owner: string;
      islands: string[];
      replaces: string[];
    }[];
  }[];
  rings: Record<string, number[][]>;
};
type Group = IslandGroups["groups"][number];

let data: IslandGroups | undefined;
let preview = false;
let full = false;
export function setIslandGroups(next?: IslandGroups, drafts = false) {
  data = next;
  preview = drafts;
}

// Most groups belong to the fitted periods, so keep them out of the first
// download. Earlier years need only a small part, which the full file repeats.
const EARLY = 512;
export async function loadIslandGroups({ start, end }: Epoch) {
  const all = touchesFitPeriod(start, end);
  if (full || (!all && (data || end < EARLY))) return;
  const loaded = all
    ? await import("./island-groups.json")
    : await import("./early-island-groups.json");
  // The full file can arrive while the small one is still on its way.
  if (full) return;
  full = all;
  setIslandGroups(
    loaded.default as IslandGroups,
    import.meta.env?.VITE_ISLAND_PREVIEW === "1",
  );
}

// Identify a fitted piece by its extent to about a hundred metres.
export function pieceKey(ring: number[][]) {
  const x = ring.map((p) => p[0]),
    y = ring.map((p) => p[1]);
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]
    .map((v) => Math.round(v * 1e3))
    .join();
}
type Mark = { group: Group; islands: string[]; replaces: string[] };
const marks = new WeakMap<Props, Mark[]>();
export function copyGroupMarks(from: Props, to: Props) {
  const list = marks.get(from);
  if (list) marks.set(to, list);
}
// The rest of an island beside a piece of the source. It is rounded to four
// decimals, so it can miss the edge of that piece by this many degrees.
export const REST_GAP = 1e-4;
export function restRings() {
  const rings = new Set<number[][]>();
  for (const id in data?.rings) if (id.includes("-")) rings.add(data.rings[id]);
  return rings;
}
export const groupNotes = (p: Props) =>
  (marks.get(p) ?? []).map((m) => m.group);

function active(year: number) {
  if (!data) return [];
  return data.groups.flatMap((group) => {
    if (!group.reviewed && !preview) return [];
    const span = group.spans.find((s) => year >= s.from && year <= s.to);
    return span ? [{ group, ...span }] : [];
  });
}
export const islandGroupVersions = (year: number) =>
  active(year).map(({ group, from }) => `islands:${group.id}:${from}`);

// The source can split one owner into several rows. The first receives the
// outlines. Every row gives up the rough pieces that they replace.
export function markIslandGroups(rows: PolityFeature[], year: number) {
  const spans = active(year);
  if (!spans.length) return rows;
  const given = new Set<string>();
  return rows.map((f) => {
    const { id } = f.properties;
    const own = spans.filter((s) => s.owner === id);
    if (!own.length) return f;
    const first = !given.has(id);
    given.add(id);
    const list = first
      ? own
      : own
          .filter((s) => s.replaces.length)
          .map((s) => ({ ...s, islands: [] }));
    if (!list.length) return f;
    const properties = retagIslands(f.properties);
    marks.set(properties, list);
    return { ...f, properties };
  });
}

export function fillIslandGroups(rows: PolityFeature[]) {
  const kept = rows.map(({ geometry: g, properties }) => {
    const replaced = new Set(
      (marks.get(properties) ?? []).flatMap((m) => m.replaces),
    );
    const parts = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    return replaced.size
      ? parts.filter(([ring]) => !replaced.has(pieceKey(ring)))
      : parts;
  });
  const added = rows.map((): number[][][][] => []);
  for (const [i, f] of rows.entries())
    for (const m of marks.get(f.properties) ?? [])
      for (const id of m.islands) {
        const part = [data!.rings[id]];
        added[id.includes("-") ? home(rows, kept, i, part) : i].push(part);
      }
  return rows.map((f, i) => {
    const g = f.geometry;
    const count = g.type === "Polygon" ? 1 : g.coordinates.length;
    // A row can end up empty, but it stays: callers pair rows by position.
    if (!added[i].length && kept[i].length === count) return f;
    const coordinates = [...kept[i], ...added[i]];
    return { ...f, geometry: { type: "MultiPolygon" as const, coordinates } };
  });
}
// The rest of an island goes to the row that holds the piece beside it, or
// the map draws a border between two rows of one country.
function home(
  rows: PolityFeature[],
  kept: number[][][][][],
  own: number,
  part: number[][][],
) {
  const { id } = rows[own].properties;
  const same = rows.flatMap((f, i) =>
    i !== own && f.properties.id === id ? [i] : [],
  );
  if (!same.length) return own;
  const beside = (i: number) =>
    kept[i].some((p) => joinParts(p, part, REST_GAP));
  return beside(own) ? own : (same.find(beside) ?? own);
}
