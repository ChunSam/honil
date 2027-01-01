import { touchesFitPeriod } from "./fit-periods.ts";
import type { Position } from "geojson";
import type { Epoch } from "./epochs";
import { copyGroupMarks, REST_GAP, restRings } from "./island-groups.ts";
import type { PolityFeature } from "./loader";
import { retagIslands } from "./roman-islands.ts";
import { joinParts, twice } from "./join-parts.ts";
import { ringBox } from "./ring-box.ts";
import { SplicedRing } from "./spliced-ring.ts";

// The source often draws a shore well inland. Each detour replaces that part
// of one outline with the real coast. It is built offline, and only where the
// bare ground touches a single country and the sea.
export type Detour = { from: Position; to: Position; path: Position[] };
export type CoastDetours = {
  coast: string;
  paths: Detour[];
  // Bare ground of one country that no detour could reach, drawn as an
  // extra part of that country.
  patches?: Position[][][];
  states: {
    from: number;
    to: number;
    // Set where the years have several theories to choose from.
    theory?: string;
    rows: Record<string, number[]>;
    patches?: Record<string, number[]>;
  }[];
};

let data: CoastDetours | undefined;
export function setCoastDetours(next?: CoastDetours) {
  data = next;
}
export async function loadCoastDetours({ start, end }: Epoch) {
  if (data || !touchesFitPeriod(start, end)) return;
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

type Theories = ReadonlySet<string> | string | null;
// A detour was measured with one theory on show, and may cross the border of
// another.
const stateAt = (year: number, theories: Theories) =>
  data?.states.find(
    (s) =>
      year >= s.from &&
      year <= s.to &&
      (s.theory === undefined
        ? typeof theories !== "string" && !theories?.size
        : typeof theories === "string"
          ? theories === s.theory
          : theories?.has(s.theory)),
  );
export const coastDetourVersions = (
  year: number,
  theories: Theories = null,
) => {
  const state = stateAt(year, theories);
  return state ? [`detours:${state.from}`] : [];
};

type Props = PolityFeature["properties"];
// Rows of one country share a set, so each detour is used once.
const marks = new WeakMap<Props, Set<number>>();
const extras = new WeakMap<Props, Set<number>>();
export function markCoastDetours(
  rows: PolityFeature[],
  year: number,
  theories: Theories = null,
) {
  const state = stateAt(year, theories);
  if (!state) return rows;
  const sets = (from?: Record<string, number[]>) =>
    new Map(
      Object.entries(from ?? {}).map(([id, list]) => [id, new Set(list)]),
    );
  const left = sets(state.rows),
    added = sets(state.patches);
  return rows.map((f) => {
    const list = left.get(f.properties.id),
      more = added.get(f.properties.id);
    if (!list && !more) return f;
    const properties = retagIslands(f.properties);
    copyGroupMarks(f.properties, properties);
    if (list) marks.set(properties, list);
    if (more) extras.set(properties, more);
    return { ...f, properties };
  });
}

// The outlines before the detours, for lines that were made along them.
const before = new WeakMap<
  PolityFeature["geometry"],
  PolityFeature["geometry"]
>();
export const beforeDetours = (g: PolityFeature["geometry"]) => before.get(g);

// Detours were measured on the fitted outline, so this must run last.
export function applyCoastDetours(rows: PolityFeature[]): PolityFeature[] {
  const done = new Set<Set<number>>();
  const moved = paths(rows);
  const rests = restRings();
  return rows.map((f, row) => {
    const { parts, changed } = moved[row];
    const more = extras.get(f.properties);
    if (more && !done.has(more) && data?.patches) {
      done.add(more);
      const like = parts[0][0];
      for (const i of more) {
        changed.add(parts.length);
        parts.push(wind(data.patches[i], like));
      }
    }
    // The rest of an island belongs to the piece that it was cut from.
    const rough = new Set<number>();
    if (rests.size)
      partsOf(f).forEach(([ring], i) => rests.has(ring) && rough.add(i));
    if (!changed.size && !rough.size) return f;
    const joined = join(parts, changed, rough);
    const geometry: PolityFeature["geometry"] =
      f.geometry.type === "Polygon" && joined.length === 1
        ? { type: "Polygon", coordinates: joined[0] }
        : { type: "MultiPolygon", coordinates: joined };
    before.set(geometry, f.geometry);
    return { ...f, geometry };
  });
}
const meets = (a: number[], b: number[]) =>
  a[0] < b[2] + REST_GAP &&
  a[2] > b[0] - REST_GAP &&
  a[1] < b[3] + REST_GAP &&
  a[3] > b[1] - REST_GAP;
// Moved coasts and patches can meet another piece of the same country. Make
// one piece of the two, or the map draws a border between them.
function join(parts: Position[][][], changed: Set<number>, rough: Set<number>) {
  const list: (Position[][] | undefined)[] = parts;
  // Each entry names a piece and the area where it is new.
  const queue = [...new Set([...changed, ...rough])].map((i) => ({
    i,
    box: ringBox(parts[i][0]),
  }));
  for (let next = queue.pop(); next; next = queue.pop()) {
    const { i, box } = next;
    for (let j = 0; j < list.length && list[i]; j++) {
      const a = list[i],
        b = list[j];
      if (!b || i === j) continue;
      const other = ringBox(b[0]);
      if (!meets(box, other)) continue;
      const [large, small] = a[0].length < b[0].length ? [j, i] : [i, j];
      const near = rough.has(i) || rough.has(j) ? REST_GAP : undefined;
      const joined = joinParts(list[large]!, list[small]!, near);
      if (!joined) continue;
      if (near) rough.add(large);
      list[large] = joined;
      list[small] = undefined;
      queue.push({ i: large, box: large === i ? other : box });
    }
  }
  return list.filter((p) => p !== undefined);
}
// Wind a patch like the country's outer ring, holes the other way.
function wind(poly: Position[][], like: Position[]) {
  const sign = Math.sign(twice(like));
  return poly.map((ring, i) =>
    Math.sign(twice(ring)) === (i ? -sign : sign) ? ring : [...ring].reverse(),
  );
}
const partsOf = ({ geometry: g }: PolityFeature) =>
  g.type === "Polygon" ? [g.coordinates] : [...g.coordinates];
function paths(rows: PolityFeature[]) {
  const used = new Map<Set<number>, Set<number>>();
  return rows.map((f) => {
    const all = marks.get(f.properties);
    const touched = new Set<number>();
    if (!all || !data) return { parts: partsOf(f), changed: touched };
    let left = used.get(all);
    if (!left) used.set(all, (left = new Set(all)));
    const parts = partsOf(f);
    const outlines = parts.map(([ring]) => new SplicedRing(ring));
    for (const index of left) {
      const i = outlines.findIndex((o) => o.replace(data!.paths[index]));
      if (i < 0) continue;
      left.delete(index);
      touched.add(i);
    }
    for (const i of touched)
      parts[i] = [outlines[i].points(), ...parts[i].slice(1)];
    return { parts, changed: touched };
  });
}
