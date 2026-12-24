// Narrow islands without inner samples use earcut, which also leaves long
// diagonals. Flores showed a grey slit. See cap-triangles.ts.
// The package exports only "earcut", which the build points at this file.
import earcut, { flatten } from "../../node_modules/earcut/src/earcut.js";
import { shorten } from "./cap-triangles.ts";

export { flatten };
export default function capEars(
  coords: ArrayLike<number>,
  holes?: number[],
  dim = 2,
) {
  const triangles: number[] = earcut(coords, holes, dim);
  if (dim !== 2) return triangles;
  const n = coords.length / 2;
  const open = new Map<number, number>();
  const halfedges = new Int32Array(triangles.length).fill(-1);
  for (let e = 0; e < triangles.length; e++) {
    const a = triangles[e],
      b = triangles[e % 3 === 2 ? e - 2 : e + 1];
    const twin = open.get(b * n + a);
    if (twin === undefined) open.set(a * n + b, e);
    else {
      halfedges[e] = twin;
      halfedges[twin] = e;
      open.delete(b * n + a);
    }
  }
  shorten(coords, triangles, halfedges);
  return triangles;
}
