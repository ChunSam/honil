type Point = readonly number[];
type Rings = readonly (readonly Point[])[];

// Nearer to an outline than this, in degrees, a point proves nothing.
const margin = 1e-6;

// Where the parallel at y meets the outline, from west to east.
function crossings(rings: Rings, y: number) {
  const found: number[] = [];
  for (const ring of rings)
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1],
        b = ring[i];
      if (a[1] > y !== b[1] > y)
        found.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
  return found.sort((a, b) => a - b);
}

// The middle of the widest stretch of land on one of a few parallels.
export function innerPoint(rings: Rings): Point | undefined {
  let south = Infinity,
    north = -Infinity;
  for (const p of rings[0]) {
    if (p[1] < south) south = p[1];
    if (p[1] > north) north = p[1];
  }
  for (const share of [0.503, 0.307, 0.709]) {
    const y = south + share * (north - south),
      at = crossings(rings, y);
    let best = 0,
      x = 0;
    for (let i = 1; i < at.length; i += 2)
      if (at[i] - at[i - 1] > best) {
        best = at[i] - at[i - 1];
        x = (at[i] + at[i - 1]) / 2;
      }
    if (best > 2 * margin) return [x, y];
  }
}

// Whether the point is inside and clear of the outline.
export function holds(rings: Rings, [x, y]: Point) {
  let inside = false;
  for (const at of crossings(rings, y)) {
    if (Math.abs(at - x) <= margin) return false;
    if (at < x) inside = !inside;
  }
  return inside;
}

// Whether a point may occur twice, so that the land may hang together only
// there. Different points can share a sum, but that is rare and only slower.
export function pinched(rings: Rings) {
  const seen = new Set<number>();
  let count = 0;
  for (const ring of rings)
    for (let i = 1; i < ring.length; i++) {
      seen.add(ring[i][0] * 1021.37 + ring[i][1]);
      count++;
    }
  return seen.size < count;
}
