import { orient2d } from "robust-predicates";
const turn = (a: number[], b: number[], c: number[]) =>
  orient2d(a[0], a[1], b[0], b[1], c[0], c[1]);
export function firstCrossing(r: number[][]) {
  const edges = r
    .slice(1)
    .map((b, i) => ({
      a: r[i],
      b,
      left: Math.min(b[0], r[i][0]),
      right: Math.max(b[0], r[i][0]),
    }))
    .sort((a, b) => a.left - b.left);
  for (let i = 0; i < edges.length; i++) {
    const { a, b, right } = edges[i];
    for (let j = i + 1; j < edges.length && edges[j].left <= right; j++) {
      const { a: c, b: d } = edges[j];
      if (
        turn(a, b, c) * turn(a, b, d) < 0 &&
        turn(c, d, a) * turn(c, d, b) < 0
      )
        return [a, b, c, d];
    }
  }
}
