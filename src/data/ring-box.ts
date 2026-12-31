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

type Part = readonly Ring[];

// The same comparison as between the JSON of both, without writing it. Each
// loop reads only one kind of array. Code that reads both lists of numbers and
// lists of lists makes V8 turn every point into a list of boxed numbers, and
// all later work on the outline takes up to twice as long.
function sameRing(a: Ring, b: Ring) {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const p = a[i],
      q = b[i];
    if (p !== q && (p[0] !== q[0] || p[1] !== q[1])) return false;
  }
  return true;
}
function samePart(a: Part, b: Part) {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!sameRing(a[i], b[i])) return false;
  return true;
}
type Shape = Part | readonly Part[];
// A point has two numbers, and a ring at least four points.
const isPart = (a: Shape): a is Part => !((a[0]?.[0]?.length ?? 0) > 3);
export function sameCoordinates(a?: Shape, b?: Shape) {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  if (isPart(a)) return isPart(b) && samePart(a, b);
  if (isPart(b)) return false;
  for (let i = 0; i < a.length; i++) if (!samePart(a[i], b[i])) return false;
  return true;
}
