import { geoContains } from "d3-geo";
import clip, { type MultiPolygon, type Polygon } from "polygon-clipping";

function box(w: number, s: number, e: number, n: number): Polygon {
  return [
    [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
      [w, s],
    ],
  ];
}

// Limit chords to the diagonal of a half-degree cell. Keep the water and
// land on the same source boundary, including islands and distributaries.
export function coastalTiles(source: MultiPolygon, bounds: number[]) {
  const [west, south, east, north] = bounds;
  if (
    bounds.length !== 4 ||
    !bounds.every(Number.isFinite) ||
    east <= west ||
    north <= south ||
    east - west > 8 ||
    north - south > 8
  )
    throw Error("Invalid coastal extent");
  const local = clip.intersection(source, box(west, south, east, north));
  const water: MultiPolygon = [],
    land: MultiPolygon = [];
  for (let x = west; x < east; x += 0.5)
    for (let y = south; y < north; y += 0.5) {
      const tile = box(x, y, Math.min(x + 0.5, east), Math.min(y + 0.5, north));
      const parts = clip.intersection(tile, local);
      land.push(...parts);
      water.push(...clip.difference(tile, parts));
    }
  if (!land.length || !water.length) throw Error("Missing shoreline");
  return { water, land };
}

// [part index, downstream end, maximum display connection in km].
// The Namhan joins the Han inland. Never join arbitrary multipart gaps.
export const outlets: Record<string, { bounds: number[]; ends: number[][] }> = {
  han: { bounds: [124, 36, 130, 39], ends: [[0, -1, 0.05]] },
  nakdong: { bounds: [124, 33.5, 130, 36], ends: [[0, -1, 5]] },
  yalu: { bounds: [123.5, 39, 126, 40.5], ends: [[2, -1, 0.05]] },
  yellow: { bounds: [117.5, 37, 120, 39], ends: [[0, -1, 12]] },
  yangtze: { bounds: [119, 30, 123, 33], ends: [[4, 0, 0.1]] },
  nile: {
    bounds: [28, 30.5, 33, 32],
    ends: [
      [6, -1, 0.1],
      [7, -1, 1],
    ],
  },
  rhine: { bounds: [3, 51, 5.5, 53], ends: [[2, -1, 0.05]] },
  mississippi: { bounds: [-92, 28.5, -87, 31], ends: [[7, -1, 1]] },
  amazonas: { bounds: [-53, -2.5, -47.5, 1.5], ends: [[1, 0, 1]] },
};

// A short cartographic link is separate from the unmodified source line.
// Use the nearest water edge in the forward half-plane, never an upstream bank.
export function connectOutlet(
  water: MultiPolygon,
  line: number[][],
  end: number,
  maxKm: number,
) {
  const p = line.at(end)!;
  const [x, y] = p,
    [prevX, prevY] = line.at(end === 0 ? 1 : -2)!;
  const cos = Math.cos((y * Math.PI) / 180);
  let distance = Infinity,
    target: number[] | undefined;
  for (const poly of water) {
    if (
      geoContains(
        { type: "Polygon", coordinates: poly.map((r) => r.slice().reverse()) },
        [x, y],
      )
    )
      return [];
    for (const ring of poly)
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1],
          [c, d] = ring[i],
          dx = (c - a) * cos,
          dy = d - b;
        const t = Math.max(
          0,
          Math.min(
            1,
            ((x - a) * cos * dx + (y - b) * dy) / (dx * dx + dy * dy),
          ),
        );
        const u = a + t * (c - a),
          v = b + t * dy;
        const km = Math.hypot((u - x) * cos, v - y) * 111.195;
        if (
          km > 0.1 &&
          (u - x) * (x - prevX) * cos * cos + (v - y) * (y - prevY) < 0
        )
          continue;
        if (km < distance) {
          distance = km;
          target = [u, v];
        }
      }
  }
  if (!target || distance > maxKm)
    throw Error("Unverified outlet " + p + " " + distance + " km");
  return distance < 1e-6 ? [] : [[p, target]];
}
