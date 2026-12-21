import { inFitPeriod, touchesFitPeriod } from "./fit-periods.ts";
import type { Epoch } from "./epochs";
import type { PolityFeature } from "./loader";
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
export function setIslandGroups(next?: IslandGroups, drafts = false) {
  data = next;
  preview = drafts;
}

// Only these periods use the groups, so keep them out of the first download.
export async function loadIslandGroups({ start, end }: Epoch) {
  if (data || !touchesFitPeriod(start, end)) return;
  const loaded = await import("./island-groups.json");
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
export const groupNotes = (p: Props) =>
  (marks.get(p) ?? []).map((m) => m.group);

function active(year: number) {
  if (!data || !inFitPeriod(year)) return [];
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
  return rows.map((f) => {
    const list = marks.get(f.properties);
    if (!list) return f;
    const added = list.flatMap((m) => m.islands.map((id) => [data!.rings[id]]));
    const replaced = new Set(list.flatMap((m) => m.replaces));
    const g = f.geometry;
    const parts = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    const coordinates = [
      ...parts.filter(([ring]) => !replaced.has(pieceKey(ring))),
      ...added,
    ];
    // A row can end up empty, but it stays: callers pair rows by position.
    if (!added.length && coordinates.length === parts.length) return f;
    return { ...f, geometry: { type: "MultiPolygon" as const, coordinates } };
  });
}
