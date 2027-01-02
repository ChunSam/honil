// Divide narrow blank ground between the countries beside it. Every point goes
// to the country whose outline is nearest, so the border runs on from where
// the two outlines stop, half way between them, to the shore.
import Delaunator from "delaunator";
import clip, {
  type MultiPolygon,
  type Pair,
  type Polygon,
} from "polygon-clipping";
import { locate } from "../../src/data/coast-detours.ts";
import { area, bounds } from "../remaining/measure.ts";

export type Side = { id: string; poly: Polygon };
const KM = 110.6;

// Whether part of the edge is neither an outline nor a tile line.
export function meetsSea(poly: Polygon, sides: { poly: Polygon }[]) {
  return poly.some((ring) =>
    ring.slice(1).some((v, i) => {
      const u = ring[i];
      if ([0, 1].some((k) => u[k] === v[k] && u[k] % 4 === 0)) return false;
      const middle = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
      return !sides.some((f) => f.poly.some((r) => locate(r, middle) >= 0));
    }),
  );
}

export function divideStrip(
  gap: Polygon,
  sides: Side[],
  // Distance in kilometres between the points that stand for an outline.
  step = 0.5,
): { id: string; poly: Polygon }[] {
  const [w, s, e, n] = bounds([gap]);
  const kx = KM * Math.cos((((s + n) / 2) * Math.PI) / 180);
  const owners: string[] = [],
    points: number[] = [];
  for (const ring of gap)
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = ring[i - 1],
        [c, d] = ring[i];
      const middle: Pair = [(a + c) / 2, (b + d) / 2];
      const side = sides.find((f) =>
        f.poly.some((r) => locate(r, middle) >= 0),
      );
      if (!side) continue;
      const count = Math.max(
        1,
        Math.ceil(Math.hypot((c - a) * kx, (d - b) * KM) / step),
      );
      // Leave out the ends: where two countries meet, the point has no owner.
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count;
        owners.push(side.id);
        points.push((a + t * (c - a) - w) * kx, (b + t * (d - b) - s) * KM);
      }
    }
  const ids = [...new Set(owners)];
  if (ids.length < 2) return ids.map((id) => ({ id, poly: gap }));
  // Four far points close the cells of the outer points.
  const far = 50 * Math.max((e - w) * kx, (n - s) * KM, 1);
  const all = Float64Array.from([
    ...points,
    ...[-far, -far, far, -far, far, far, -far, far],
  ]);
  const { triangles, halfedges } = new Delaunator(all);
  const centre = (t: number): Pair => {
    const [i, j, k] = [0, 1, 2].map((v) => triangles[3 * t + v] * 2);
    const ax = all[i],
      ay = all[i + 1];
    const dx = all[j] - ax,
      dy = all[j + 1] - ay,
      ex = all[k] - ax,
      ey = all[k + 1] - ay;
    const d = 2 * (dx * ey - dy * ex),
      p = dx * dx + dy * dy,
      q = ex * ex + ey * ey;
    return [
      (ax + (ey * p - dy * q) / d) / kx + w,
      (ay + (dx * q - ex * p) / d) / KM + s,
    ];
  };
  const next = (v: number) => (v % 3 === 2 ? v - 2 : v + 1);
  const seen = new Set<number>();
  const cells = new Map<string, MultiPolygon>(ids.map((id) => [id, []]));
  for (let v = 0; v < triangles.length; v++) {
    const p = triangles[v];
    if (seen.has(p) || p >= owners.length) continue;
    seen.add(p);
    const ring: Pair[] = [];
    let at = v;
    do {
      ring.push(centre(Math.floor(at / 3)));
      at = next(halfedges[at] < 0 ? at : halfedges[at]);
      if (at === v) break;
    } while (ring.length < 1000);
    if (ring.length < 3) continue;
    cells.get(owners[p])!.push([[...ring, ring[0]]]);
  }
  // Cut each share out of what is left, so that two shares have equal edges.
  const out: { id: string; poly: Polygon }[] = [];
  let left: MultiPolygon = [gap];
  const last = ids.pop()!;
  for (const id of ids) {
    const [first, ...rest] = cells.get(id)!;
    const ground = clip.union(first, ...rest);
    for (const poly of clip.intersection(left, ground)) out.push({ id, poly });
    left = clip.difference(left, ground);
  }
  for (const poly of left) out.push({ id: last, poly });
  return out;
}

// Where the border of today runs through the strip between the same sides, it
// is a better line than the nearest outline. A present country belongs to the
// side with its own ID, or else to the side that is nearest to most of it. Each
// must fall to a different side, and every side must get one. Otherwise the
// strip stays as it was divided.
export function alongBorder(
  gap: Polygon,
  shares: Side[],
  countries: { id: string; land: MultiPolygon }[],
): Side[] {
  const least = area([gap]) * 0.03;
  const landOf = (id: string) =>
    shares.filter((s) => s.id === id).map((s) => s.poly);
  const sides = [...new Set(shares.map(({ id }) => id))].filter(
    (id) => area(landOf(id)) >= least,
  );
  const present = countries
    .map(({ id, land }) => ({ id, ground: clip.intersection(gap, land) }))
    .filter(({ ground }) => area(ground) >= least);
  if (sides.length < 2 || present.length !== sides.length) return shares;
  const given = new Map<string, MultiPolygon>();
  for (const { id, ground } of present)
    if (sides.includes(id)) given.set(id, ground);
  for (const { ground } of present.filter(({ id }) => !sides.includes(id))) {
    const left = sides.filter((id) => !given.has(id));
    // The last side left needs no measure.
    const [best] = left
      .map((id) => ({
        id,
        km2: left.length > 1 ? area(clip.intersection(ground, landOf(id))) : 1,
      }))
      .sort((a, b) => b.km2 - a.km2);
    if (!best.km2) return shares;
    given.set(best.id, ground);
  }
  const known = [...given.values()].flat();
  return [
    ...[...given].flatMap(([id, ground]) =>
      ground.map((poly) => ({ id, poly })),
    ),
    ...shares.flatMap(({ id, poly }) =>
      clip.difference(poly, known).map((rest) => ({ id, poly: rest })),
    ),
  ];
}
