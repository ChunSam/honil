import type { Polygon, MultiPolygon } from "geojson";

// In globe radii. Keep depth separation just above the chord error of
// one-degree facets. Labels and strokes share the same projection.
export const surface = {
  land: 0.0002,
  polity: 0.0004,
  overlay: 0.00054,
  path: 0.00059,
  // Cover polygon strokes (cap + 0.0001) and custom border paths at sea.
  ocean: 0.00069,
} as const;

// A sampled Delaunay cap may bridge a notch if an adjacent vertex is
// inside the circle with the long edge as diameter. Split that edge at
// the length of the shorter side. Also balance edges with more than a
// 2:1 length ratio where interior samples can leave a gap at a right angle.
function protectCorners(ring: number[][]) {
  const n = ring.length - 1;
  if (n < 3) return ring;
  let out: number[][] | undefined;
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[i + 1];
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const length2 = dx * dx + dy * dy;
    if (length2 > 4 || length2 < 1e-10) {
      out?.push(b);
      continue;
    }
    const cut = (p: number[], reverse = false) => {
      const x = p[0] - a[0],
        y = p[1] - a[1];
      const adjacent2 = reverse ? (x - dx) ** 2 + (y - dy) ** 2 : x * x + y * y;
      if (adjacent2 * 4 >= length2 && x * (x - dx) + y * (y - dy) >= 0)
        return 0;
      const ratio = Math.sqrt(adjacent2 / length2);
      return reverse ? 1 - ratio : ratio;
    };
    const t = cut(ring[(i + n - 1) % n]),
      u = cut(ring[(i + 2) % n], true);
    if (t || u) {
      out ??= ring.slice(0, i + 1);
      for (const k of new Set([Math.min(t, u), Math.max(t, u)])) {
        if (k > 1e-5 && k < 1 - 1e-5) out.push([a[0] + k * dx, a[1] + k * dy]);
      }
    }
    out?.push(b);
  }
  return out ?? ring;
}

type Shape = Polygon | MultiPolygon;
const caps = new WeakMap<Shape, Shape>();
export function capGeometry(g: Shape): Shape {
  const previous = caps.get(g);
  if (previous) return previous;
  const result: Shape =
    g.type === "Polygon"
      ? { type: g.type, coordinates: g.coordinates.map(protectCorners) }
      : {
          type: g.type,
          coordinates: g.coordinates.map((poly) => poly.map(protectCorners)),
        };
  caps.set(g, result);
  return result;
}
