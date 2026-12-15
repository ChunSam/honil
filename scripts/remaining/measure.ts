import clipping, {
  type MultiPolygon,
  type Polygon,
  type Pair,
} from "polygon-clipping";

export const years = (start: number, end: number) =>
  end - start + 1 - Number(start <= 0 && end >= 0);
export const qualifies = (km2: number, small: number) =>
  km2 > 5000 || km2 > 0.01 * small;

// EPSG:6933, WGS84 cylindrical equal area. The two standard-parallel
// scale factors cancel in the area integral. Work in kilometres.
const rad = Math.PI / 180,
  radius = 6378.137,
  f = 1 / 298.257223563,
  e2 = f * (2 - f),
  e = Math.sqrt(e2);
function north(lat: number) {
  const s = Math.sin(lat * rad);
  return (
    ((radius * (1 - e2)) / 2) * (s / (1 - e2 * s * s) + Math.atanh(e * s) / e)
  );
}

// Vincenty's inverse on short, densified WGS84 segments.
function distance(x: number, y: number, u: number, v: number) {
  const a = Math.atan((1 - f) * Math.tan(y * rad)),
    b = Math.atan((1 - f) * Math.tan(v * rad));
  const sa = Math.sin(a),
    ca = Math.cos(a),
    sb = Math.sin(b),
    cb = Math.cos(b);
  const l = (u - x) * rad;
  let lambda = l;
  for (let i = 0; i < 10; i++) {
    const sin = Math.sin(lambda),
      cos = Math.cos(lambda);
    const s = Math.hypot(cb * sin, ca * sb - sa * cb * cos);
    if (!s) return 0;
    const c = sa * sb + ca * cb * cos,
      sigma = Math.atan2(s, c);
    const alpha = (ca * cb * sin) / s,
      k = 1 - alpha * alpha;
    const m = k > 0 ? c - (2 * sa * sb) / k : 0;
    const C = (f / 16) * k * (4 + f * (4 - 3 * k));
    const next =
      l + (1 - C) * f * alpha * (sigma + C * s * (m + C * c * (2 * m * m - 1)));
    if (Math.abs(next - lambda) < 1e-16) {
      const t = (k * e2) / (1 - e2);
      const A = 1 + (t / 16384) * (4096 + t * (-768 + t * (320 - 175 * t)));
      const B = (t / 1024) * (256 + t * (-128 + t * (74 - 47 * t)));
      const delta =
        B *
        s *
        (m +
          (B / 4) *
            (c * (2 * m * m - 1) -
              (B / 6) * m * (4 * s * s - 3) * (4 * m * m - 3)));
      return radius * (1 - f) * A * (sigma - delta);
    }
    lambda = next;
  }
  throw Error("Non-convergent segment");
}

function measure(parts: MultiPolygon, perimeter = false) {
  let sum = 0;
  for (const part of parts)
    for (const [index, ring] of part.entries()) {
      let total = 0;
      const origin = north(ring[0][1]);
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1],
          [c, d] = ring[i];
        const n = Math.ceil(Math.hypot(c - a, d - b) / 0.05);
        let x = a,
          y = b,
          h = north(b) - origin;
        for (let j = 1; j <= n; j++) {
          const u = a + ((c - a) * j) / n,
            v = b + ((d - b) * j) / n;
          const z = north(v) - origin;
          total += perimeter
            ? distance(x, y, u, v)
            : ((u - x) * rad * radius * (h + z)) / 2;
          x = u;
          y = v;
          h = z;
        }
      }
      sum += (!perimeter && index ? -1 : 1) * Math.abs(total);
    }
  return sum;
}
export const area = (p: MultiPolygon) => measure(p);
export const width = (p: MultiPolygon) => (2 * area(p)) / measure(p, true);

type Box = [number, number, number, number];
const boxes = new WeakMap<MultiPolygon | Polygon, Box>();
export function bounds(parts: MultiPolygon | Polygon) {
  let box = boxes.get(parts);
  if (!box) {
    box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const part of parts) {
      const ring = (typeof part[0][0] === "number" ? part : part[0]) as Pair[];
      for (const [x, y] of ring) {
        box[0] = Math.min(box[0], x);
        box[1] = Math.min(box[1], y);
        box[2] = Math.max(box[2], x);
        box[3] = Math.max(box[3], y);
      }
    }
    boxes.set(parts, box);
  }
  return box;
}
export function overlaps([a, b, c, d]: Box, [x, y, u, v]: Box) {
  return a < u && b < v && c > x && d > y;
}
export function intersect(a: MultiPolygon, b: MultiPolygon) {
  const x = a.filter((p) => overlaps(bounds(p), bounds(b)));
  if (!x.length) return [];
  const y = b.filter((p) => overlaps(bounds(p), bounds(x)));
  if (!y.length) return [];
  try {
    return clipping.intersection(x, y);
  } catch (error) {
    // Nearly coincident residual edges can exhaust the sweep queue or
    // segment limit. Retry once on a ~1 μm grid and surface any failure.
    console.warn(
      "Retrying intersection on an 11-decimal grid",
      error instanceof Error ? error.message : error,
    );
    const snap = (p: MultiPolygon) =>
      p.map((poly) =>
        poly.map((r) =>
          r.map(([a, b]): Pair => [+a.toFixed(11), +b.toFixed(11)]),
        ),
      );
    return clipping.intersection(snap(x), snap(y));
  }
}
