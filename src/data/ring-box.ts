type Ring = readonly (readonly number[])[];

// Rings are never changed once drawn, so their extents can be kept.
const boxes = new WeakMap<Ring, number[]>();
export function ringBox(ring: Ring) {
  let found = boxes.get(ring);
  if (!found) {
    let w = Infinity,
      s = Infinity,
      e = -Infinity,
      n = -Infinity;
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i],
        x = p[0],
        y = p[1];
      if (x < w) w = x;
      if (x > e) e = x;
      if (y < s) s = y;
      if (y > n) n = y;
    }
    boxes.set(ring, (found = [w, s, e, n]));
  }
  return found;
}

// The same comparison as between the JSON of both, without writing it.
export function sameCoordinates(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length)
    return false;
  for (let i = 0; i < a.length; i++)
    if (a[i] !== b[i] && !sameCoordinates(a[i], b[i])) return false;
  return true;
}
