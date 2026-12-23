import clip, {
  type MultiPolygon,
  type Pair,
  type Polygon,
} from "polygon-clipping";
import held from "./held-islands.json" with { type: "json" };
import type { PolityFeature } from "./loader";
import { ringBox, sameCoordinates } from "./ring-box.ts";
import { keepVertices } from "./roman-islands.ts";

const islands = held.islands.map(({ mask, from, to, area }) => {
  const points = (area as MultiPolygon).flatMap(([outer]) => outer);
  const x = points.map((p) => p[0]),
    y = points.map((p) => p[1]);
  return {
    mask,
    from,
    to,
    area: area as MultiPolygon,
    box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)],
  };
});
const active = (year: number) =>
  islands.filter(({ from, to }) => from <= year && year <= to);

// The coast builders leave these masks alone as well. They cut a large island
// into tiles named mask/x/y.
export const isHeld = (piece: string | number, year: number) =>
  active(year).some((i) => String(i.mask) === String(piece).split("/")[0]);

// The display changes in a year when an island starts or ends being held.
export const heldVersions = (year: number) =>
  active(year).map(({ mask, from }) => `held:${mask}:${from}`);

const partsOf = (f: PolityFeature) =>
  (f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates) as MultiPolygon;
function meets(part: Polygon, [w, s, e, n]: number[], pad = 0) {
  const [a, b, c, d] = ringBox(part[0]);
  return a < e + pad && c > w - pad && b < n + pad && d > s - pad;
}
// Fitted coasts can reach across a strait. On a held island and the water
// round it, put back what the source draws there, which may be nothing.
export function keepHeld(
  source: PolityFeature[],
  fitted: PolityFeature[],
  year: number,
): PolityFeature[] {
  const list = active(year);
  if (!list.length) return fitted;
  return fitted.map((f, i) => {
    const parts = partsOf(f),
      old = partsOf(source[i]);
    const here = list.filter(({ box }) =>
      [...parts, ...old].some((p) => meets(p, box)),
    );
    // Compare small cut-outs first: clipping a whole empire is slow.
    const changed = here.flatMap(({ area, box }) => {
      // A part beyond the crop margin of 0.01 leaves nothing.
      const around = (from: MultiPolygon) =>
        from.flatMap((p) => (meets(p, box, 0.02) ? crop(p, box) : []));
      const inside = (near: Polygon[]) =>
        near.length ? clip.intersection(near, area) : [];
      const before = around(old),
        after = around(parts);
      if (sameCoordinates(before, after)) return [];
      const then = inside(before);
      return sameCoordinates(inside(after), then) ? [] : [{ area, box, then }];
    });
    if (!changed.length) return f;
    const near = parts.filter((p) => changed.some(({ box }) => meets(p, box)));
    const areas = changed.map((c) => c.area);
    const rest = near.length ? clip.difference(near, ...areas) : [];
    const then = changed.flatMap((c) => c.then);
    const next = then.length ? clip.union(rest, then) : rest;
    // Clipping drops vertices on straight edges and winds the other way.
    const rings = near.flat();
    const wound = next.map((part) =>
      part.map((ring) =>
        rings.reduce((r, s) => keepVertices(r, s), [...ring].reverse()),
      ),
    );
    const all = [...parts.filter((p) => !near.includes(p)), ...wound];
    if (!all.length) return f;
    return {
      ...f,
      geometry:
        all.length === 1
          ? { type: "Polygon", coordinates: all[0] }
          : { type: "MultiPolygon", coordinates: all },
    };
  });
}
// Cut a polygon down to a box, one side at a time. Edges along the box can
// double back, which is harmless a margin away from the island.
function crop(part: Polygon, [w, s, e, n]: number[]): Polygon[] {
  const sides: [number, number, number][] = [
    [0, 1, w - 0.01],
    [0, -1, -(e + 0.01)],
    [1, 1, s - 0.01],
    [1, -1, -(n + 0.01)],
  ];
  const rings = part.map((ring) => {
    let out = ring.slice(1);
    for (const [axis, sign, limit] of sides) {
      const next: Pair[] = [];
      for (const [i, b] of out.entries()) {
        const a = out.at(i - 1)!;
        const u = a[axis] * sign - limit,
          v = b[axis] * sign - limit;
        if (u * v < 0) {
          const t = u / (u - v);
          next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
        if (v >= 0) next.push(b);
      }
      out = next;
    }
    return out.length > 2 ? [...out, out[0]] : [];
  });
  if (!rings[0].length) return [];
  return [rings.filter((r) => r.length)];
}
