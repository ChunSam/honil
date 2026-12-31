// three-conic-polygon-geometry triangulates longitude and latitude as a plane.
// Far north, samples one degree apart are several degrees of longitude apart,
// so it picks long north-south triangles. Their middle sinks below the land
// and leaves grey slits. Swap those diagonals for shorter ones afterwards.
// Border edges are sampled below one degree, so no border is ever swapped.
import Delaunator from "delaunator/index.js";

// About 1.7 degrees. Facets clear the land up to about 2.3 degrees.
const limit = 0.03;
const rad = Math.PI / 180;

export default class CapTriangles extends Delaunator<
  Float64Array<ArrayBuffer>
> {
  static override from<P = ArrayLike<number>>(
    points: ArrayLike<P>,
    getX = (p: P) => (p as ArrayLike<number>)[0],
    getY = (p: P) => (p as ArrayLike<number>)[1],
  ) {
    const coords = new Float64Array(points.length * 2);
    for (let i = 0; i < points.length; i++) {
      coords[2 * i] = getX(points[i]);
      coords[2 * i + 1] = getY(points[i]);
    }
    const result = new CapTriangles(coords);
    shorten(coords, result.triangles, result.halfedges);
    return result;
  }
}

export function shorten(
  coords: ArrayLike<number>,
  triangles: Uint32Array | number[],
  halfedges: Int32Array,
) {
  // Squared chord on the unit sphere.
  const chord = (a: number, b: number) => {
    const y = coords[2 * a + 1] * rad,
      v = coords[2 * b + 1] * rad;
    return (
      4 *
      (Math.sin((v - y) / 2) ** 2 +
        Math.cos(y) *
          Math.cos(v) *
          Math.sin(((coords[2 * b] - coords[2 * a]) * rad) / 2) ** 2)
    );
  };
  const turn = (a: number, b: number, c: number) =>
    (coords[2 * b] - coords[2 * a]) * (coords[2 * c + 1] - coords[2 * a + 1]) -
    (coords[2 * b + 1] - coords[2 * a + 1]) * (coords[2 * c] - coords[2 * a]);
  const next = (e: number) => (e % 3 === 2 ? e - 2 : e + 1);
  const link = (a: number, b: number) => {
    halfedges[a] = b;
    if (b !== -1) halfedges[b] = a;
  };
  const queue: number[] = [];
  for (let e = 0; e < halfedges.length; e++)
    if (halfedges[e] > e) queue.push(e);
  // Every swap shortens a diagonal, so this ends.
  while (queue.length) {
    const e = queue.pop()!,
      o = halfedges[e];
    if (o === -1) continue;
    const a = triangles[e],
      b = triangles[next(e)];
    // No chord is longer than the line on the plane, which needs no sines.
    const dx = (coords[2 * b] - coords[2 * a]) * rad,
      dy = (coords[2 * b + 1] - coords[2 * a + 1]) * rad;
    if (dx * dx + dy * dy < 0.999 * limit ** 2) continue;
    const old = chord(a, b);
    if (old < limit ** 2) continue;
    const e1 = next(e),
      e2 = next(e1),
      o1 = next(o),
      o2 = next(o1);
    const c = triangles[e2],
      d = triangles[o2];
    if (chord(c, d) >= old * (1 - 1e-9)) continue;
    // Both new triangles must wind as before. Earcut and Delaunator differ.
    const side = Math.sign(turn(a, b, c) || turn(b, a, d));
    if (turn(a, d, c) * side <= 0 || turn(d, b, c) * side <= 0) continue;
    const bc = halfedges[e1],
      ad = halfedges[o1];
    // e becomes (a, d, c) and o becomes (d, b, c).
    const ca = halfedges[e2],
      db = halfedges[o2];
    const i = e - (e % 3),
      j = o - (o % 3);
    [a, d, c].forEach((v, k) => (triangles[i + k] = v));
    [d, b, c].forEach((v, k) => (triangles[j + k] = v));
    link(i, ad);
    link(i + 1, j + 2);
    link(i + 2, ca);
    link(j, db);
    link(j + 1, bc);
    for (const k of [i, i + 2, j, j + 1]) queue.push(k);
  }
}
