import type { Polygon, Position } from "geojson";

// three-conic-polygon-geometry tests every sample and triangle against the
// same outline. Index the edges by latitude once instead of rescanning them.
// Each band lists its edges as four numbers in a row: x, y, u, v.
type Index = { scale: number; south: number; bands: number[][] };
const indices = new WeakMap<Polygon, Index[]>();

function index(ring: Position[]): Index {
  let south = Infinity,
    north = -Infinity;
  for (const [, y] of ring) {
    south = Math.min(south, y);
    north = Math.max(north, y);
  }
  const count = Math.max(1, Math.ceil(ring.length / 8));
  const scale = north > south ? count / (north - south) : 0;
  const bands = Array.from({ length: count + 1 }, (): number[] => []);
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i - 1],
      [u, v] = ring[i];
    const last = Math.floor((Math.max(y, v) - south) * scale);
    for (let b = Math.floor((Math.min(y, v) - south) * scale); b <= last; b++)
      bands[b].push(x, y, u, v);
  }
  return { scale, south, bands };
}

// 0 outside, 1 inside, 2 on the outline.
function locate({ scale, south, bands }: Index, x: number, y: number) {
  let odd = 0;
  const band = bands[Math.floor((y - south) * scale)];
  if (!band) return 0;
  for (let i = 0; i < band.length; i += 4) {
    const b = band[i + 1],
      d = band[i + 3];
    if ((b > y && d > y) || (b < y && d < y)) continue;
    const a = band[i],
      c = band[i + 2];
    const cross = (c - a) * (y - b) - (d - b) * (x - a);
    if (
      cross === 0 &&
      x >= Math.min(a, c) &&
      x <= Math.max(a, c) &&
      y >= Math.min(b, d) &&
      y <= Math.max(b, d)
    )
      return 2;
    if (b > y !== d > y && cross > 0 === d > b) odd ^= 1;
  }
  return odd;
}

export function booleanPointInPolygon(point: Position, polygon: Polygon) {
  const x = point[0],
    y = point[1];
  let rings = indices.get(polygon);
  if (!rings) indices.set(polygon, (rings = polygon.coordinates.map(index)));
  for (let i = 0; i < rings.length; i++) {
    const at = locate(rings[i], x, y);
    if (at !== 2 && at !== (i ? 0 : 1)) return false;
  }
  return true;
}
export default booleanPointInPolygon;
