import clip, { type Polygon } from "polygon-clipping";
import { intersect } from "../remaining/measure.ts";

// Ground that a four-degree tile line cut. Pieces that share a stretch of a
// tile line are one area. An area with a broad piece is left out, because a
// corner of it would pass as a narrow strip. Only the others are united, as
// uniting a blank continent takes minutes.
export function joinTiles<T extends { poly: Polygon; wide: number }>(
  list: T[],
  limit: number,
): { poly: Polygon; parts: T[] }[] {
  type Side = { from: number; to: number; i: number };
  const lines = new Map<string, Side[]>();
  for (const [i, { poly }] of list.entries())
    for (const ring of poly)
      for (let k = 1; k < ring.length; k++)
        for (const axis of [0, 1]) {
          const at = ring[k][axis];
          if (at % 4 || at !== ring[k - 1][axis]) continue;
          const a = ring[k - 1][1 - axis],
            b = ring[k][1 - axis];
          const key = axis + ":" + at;
          lines.set(key, [
            ...(lines.get(key) ?? []),
            { from: Math.min(a, b), to: Math.max(a, b), i },
          ]);
        }
  const root = list.map((_, i) => i);
  const find = (i: number): number =>
    root[i] === i ? i : (root[i] = find(root[i]));
  for (const sides of lines.values()) {
    sides.sort((a, b) => a.from - b.from);
    let open: Side[] = [];
    for (const s of sides) {
      open = open.filter((o) => o.to > s.from + 1e-9);
      for (const o of open) if (s.to > s.from) root[find(o.i)] = find(s.i);
      open.push(s);
    }
  }
  const groups = new Map<number, T[]>();
  for (const [i, item] of list.entries()) {
    const r = find(i);
    groups.set(r, [...(groups.get(r) ?? []), item]);
  }
  return [...groups.values()]
    .filter((parts) => !parts.some(({ wide }) => wide >= limit))
    .flatMap((parts) => {
      const [first, ...rest] = parts.map(({ poly }) => poly);
      return clip.union(first, ...rest).map((poly) => ({
        poly,
        parts: parts.filter((g) => intersect([poly], [g.poly]).length),
      }));
    });
}
