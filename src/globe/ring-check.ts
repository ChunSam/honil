import { orient2d } from "robust-predicates";
const turn = (a: number[], b: number[], c: number[]) =>
  orient2d(a[0], a[1], b[0], b[1], c[0], c[1]);
export function firstCrossing(r: number[][]) {
  const found = crossing(r.slice(1).map((b, i) => ({ a: r[i], b })));
  return found && [found[0].a, found[0].b, found[1].a, found[1].b];
}
// The first two edges that cross each other.
export function crossing<E extends { a: number[]; b: number[] }>(list: E[]) {
  const edges = list
    .map((edge) => {
      const { a, b } = edge;
      return {
        edge,
        a,
        b,
        left: Math.min(b[0], a[0]),
        right: Math.max(b[0], a[0]),
        bottom: Math.min(b[1], a[1]),
        top: Math.max(b[1], a[1]),
      };
    })
    .sort((a, b) => a.left - b.left);
  for (let i = 0; i < edges.length; i++) {
    const { a, b, right, bottom, top } = edges[i];
    for (let j = i + 1; j < edges.length && edges[j].left <= right; j++) {
      const other = edges[j];
      // Edges that share no latitude cannot cross.
      if (other.bottom > top || other.top < bottom) continue;
      const { a: c, b: d } = other;
      if (
        turn(a, b, c) * turn(a, b, d) < 0 &&
        turn(c, d, a) * turn(c, d, b) < 0
      )
        return [edges[i].edge, other.edge] as const;
    }
  }
}
