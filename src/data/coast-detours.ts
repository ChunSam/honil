import type { Position } from "geojson";
import type { Epoch } from "./epochs";
import { copyGroupMarks } from "./island-groups.ts";
import type { PolityFeature } from "./loader";
import { retagIslands } from "./roman-islands.ts";

// The source often draws a shore well inland. Each detour replaces that part
// of one outline with the real coast. It is built offline, and only where the
// bare ground touches a single country and the sea.
export type Detour = { from: Position; to: Position; path: Position[] };
export type CoastDetours = {
  coast: string;
  paths: Detour[];
  states: { from: number; to: number; rows: Record<string, number[]> }[];
};

let data: CoastDetours | undefined;
export function setCoastDetours(next?: CoastDetours) {
  data = next;
}
export async function loadCoastDetours({ start, end }: Epoch) {
  if (data || end < 1800 || start > 1913) return;
  const loaded = await import("./coast-detours.json");
  setCoastDetours(loaded.default as unknown as CoastDetours);
}

// Where a point lies on a ring, as an edge index plus a fraction.
export function locate(ring: Position[], [x, y]: Position) {
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [c, d] = ring[i];
    if (
      x < Math.min(a, c) - 2e-6 ||
      x > Math.max(a, c) + 2e-6 ||
      y < Math.min(b, d) - 2e-6 ||
      y > Math.max(b, d) + 2e-6
    )
      continue;
    const u = c - a,
      v = d - b,
      length2 = u * u + v * v;
    if (!length2) continue;
    const t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / length2));
    if (Math.hypot(a + t * u - x, b + t * v - y) < 2e-6) return i - 1 + t;
  }
  return -1;
}

// Walk the ring from the end of the detour round to its start, then follow
// the coast. The detour runs in the direction of the ring.
export function detour(ring: Position[], { from, to, path }: Detour) {
  const a = locate(ring, from),
    b = locate(ring, to);
  if (a < 0 || b < 0 || a === b) return;
  const n = ring.length - 1;
  const out: Position[] = [to];
  const stop = a > b ? a : a + n;
  for (let i = Math.floor(b) + 1; i < stop; i++) {
    const p = ring[i % n];
    const last = out[out.length - 1];
    if (p[0] !== last[0] || p[1] !== last[1]) out.push(p);
  }
  out.push(from, ...path, to);
  return out.length > 3 ? out : undefined;
}

const stateAt = (year: number) =>
  data?.states.find((s) => year >= s.from && year <= s.to);
export const coastDetourVersions = (year: number) => {
  const state = stateAt(year);
  return state ? [`detours:${state.from}`] : [];
};

type Props = PolityFeature["properties"];
// Rows of one country share a set, so each detour is used once.
const marks = new WeakMap<Props, Set<number>>();
export function markCoastDetours(rows: PolityFeature[], year: number) {
  const state = stateAt(year);
  if (!state) return rows;
  const left = new Map(
    Object.entries(state.rows).map(([id, list]) => [id, new Set(list)]),
  );
  return rows.map((f) => {
    const list = left.get(f.properties.id);
    if (!list) return f;
    const properties = retagIslands(f.properties);
    copyGroupMarks(f.properties, properties);
    marks.set(properties, list);
    return { ...f, properties };
  });
}

// Detours were measured on the fitted outline, so this must run last.
export function applyCoastDetours(rows: PolityFeature[]) {
  const used = new Map<Set<number>, Set<number>>();
  return rows.map((f) => {
    const all = marks.get(f.properties);
    if (!all || !data) return f;
    let left = used.get(all);
    if (!left) used.set(all, (left = new Set(all)));
    const g = f.geometry;
    const parts = g.type === "Polygon" ? [g.coordinates] : [...g.coordinates];
    let changed = false;
    for (const index of left)
      for (const [i, [ring, ...holes]] of parts.entries()) {
        const next = detour(ring, data.paths[index]);
        if (!next) continue;
        parts[i] = [next, ...holes];
        left.delete(index);
        changed = true;
        break;
      }
    if (!changed) return f;
    return {
      ...f,
      geometry:
        g.type === "Polygon"
          ? { ...g, coordinates: parts[0] }
          : { ...g, coordinates: parts },
    };
  });
}
