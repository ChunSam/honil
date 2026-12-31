import { ringBox } from "./ring-box.ts";

export function splitEdges<T extends number[]>(ring: T[], points: T[]) {
  const result = [ring[0]];
  // A point on an edge lies in its extent. Drop the rest before measuring.
  const [west, south, east, north] = ringBox(ring);
  points = points.filter(
    ([u, v]) =>
      u > west - 1e-6 &&
      u < east + 1e-6 &&
      v > south - 1e-6 &&
      v < north + 1e-6,
  );
  if (!points.length) return ring.slice();
  // From west to east, so that an edge looks only at the points above it.
  const order = points.map((_, i) => i);
  order.sort((a, b) => points[a][0] - points[b][0]);
  const from = (limit: number) => {
    let low = 0,
      high = order.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (points[order[middle]][0] > limit) high = middle;
      else low = middle + 1;
    }
    return low;
  };
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i - 1],
      b = ring[i],
      dx = b[0] - x,
      dy = b[1] - y;
    const length = Math.hypot(dx, dy);
    const left = Math.min(x, b[0]) - 1e-6,
      right = Math.max(x, b[0]) + 1e-6,
      bottom = Math.min(y, b[1]) - 1e-6,
      top = Math.max(y, b[1]) + 1e-6;
    const distance = ([u, v]: T) => ((u - x) * dx + (v - y) * dy) / length;
    const interior: number[] = [];
    for (let k = from(left); k < order.length; k++) {
      const p = points[order[k]];
      if (p[0] >= right) break;
      if (
        p[1] > bottom &&
        p[1] < top &&
        Math.abs((p[0] - x) * dy - (p[1] - y) * dx) < 1e-10 * length &&
        distance(p) > 1e-10 &&
        distance(p) < length - 1e-10
      )
        interior.push(order[k]);
    }
    // Points at the same distance stay in the order they were given.
    interior.sort((a, b) => distance(points[a]) - distance(points[b]) || a - b);
    for (const k of interior) {
      const p = points[k];
      const last = result[result.length - 1];
      if (p[0] !== last[0] || p[1] !== last[1]) result.push(p);
    }
    result.push(b);
  }
  return result;
}
