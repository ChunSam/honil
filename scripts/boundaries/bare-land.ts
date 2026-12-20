// Land pieces, painted fills and the bare ground between them.
import { createHash } from "node:crypto";
import clip, {
  type MultiPolygon,
  type Pair,
  type Polygon,
} from "polygon-clipping";
import type { PolityFeature } from "../../src/data/loader.ts";
import { detailedLand } from "../build-land.ts";
import { area, bounds, intersect, overlaps } from "../remaining/measure.ts";

export const land = (await detailedLand()).features.flatMap(
  ({ geometry: g }) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates),
) as MultiPolygon;
// Work on islands whole and on continents in four-degree tiles. Three screen
// pixels at altitude 0.08 cover about 1.8 km.
export type Piece = {
  id: string;
  mask: MultiPolygon;
  km2: number;
  whole: boolean;
};
export const pieces: Piece[] = [];
for (const [p, poly] of land.entries()) {
  const [w, s, e, n] = bounds([poly]);
  if (e - w < 6 && n - s < 6) {
    const km2 = area([poly]);
    if (km2 >= 3)
      pieces.push({ id: String(p), mask: [poly], km2, whole: true });
    continue;
  }
  // Cut broad blocks first. Clipping Eurasia again for each tile is slow.
  const blocks = new Map<string, MultiPolygon>();
  const block = (x: number, y: number) => {
    const u = Math.floor(x / 20) * 20,
      v = Math.floor(y / 20) * 20;
    const key = [u, v].join();
    let found = blocks.get(key);
    if (!found) {
      found = intersect(
        [poly],
        [
          [
            [
              [u, v],
              [u + 20, v],
              [u + 20, v + 20],
              [u, v + 20],
              [u, v],
            ],
          ],
        ],
      );
      blocks.set(key, found);
    }
    return found;
  };
  for (let x = Math.floor(w / 4) * 4; x < e; x += 4)
    for (let y = Math.floor(s / 4) * 4; y < n; y += 4) {
      const tile: Polygon = [
        [
          [x, y],
          [x + 4, y],
          [x + 4, y + 4],
          [x, y + 4],
          [x, y],
        ],
      ];
      const source = block(x, y);
      const mask = source.length ? intersect(source, [tile]) : [];
      if (mask.length)
        pieces.push({
          id: [p, x, y].join("/"),
          mask,
          km2: area(mask),
          whole: false,
        });
    }
}
// Reuse each fill cut to a padded ten-degree block. The key of the local
// outline also lets unchanged coasts survive a distant border change.
const local = new Map<string, { poly: Polygon; key: string }[]>();
export type Fill = {
  id: string;
  poly: Polygon;
  b: ReturnType<typeof bounds>;
  key: string;
};
export function cut(f: Fill, piece: Piece) {
  const [w, s, e, n] = bounds(piece.mask);
  const u = Math.floor((w + e) / 20) * 10,
    v = Math.floor((s + n) / 20) * 10;
  const key = [f.key, u, v].join("|");
  let found = local.get(key);
  if (!found) {
    const block: Polygon = [
      [
        [u - 4, v - 4],
        [u + 14, v - 4],
        [u + 14, v + 14],
        [u - 4, v + 14],
        [u - 4, v - 4],
      ],
    ];
    found = intersect([f.poly], [block]).map((poly) => ({
      poly,
      key: createHash("sha1").update(JSON.stringify(poly)).digest("hex"),
    }));
    local.set(key, found);
  }
  return found.map((c) => ({ id: f.id, b: bounds([c.poly]), ...c }));
}

export const fillsOf = (shown: PolityFeature[]): Fill[] =>
  shown.flatMap(({ geometry: g, properties: p }) =>
    (
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon
    ).map((poly) => {
      const b = bounds([poly]);
      return {
        id: p.id,
        poly,
        b,
        key: [p.id, ...b, poly[0].length, area([poly])].join(),
      };
    }),
  );
// Fills that reach a piece, cut to its neighbourhood.
export function nearby(piece: Piece, fills: Fill[]) {
  const [w, s, e, n] = bounds(piece.mask);
  const reach: ReturnType<typeof bounds> = [
    w - 0.05,
    s - 0.05,
    e + 0.05,
    n + 0.05,
  ];
  const near = fills
    .filter((f) => overlaps(reach, f.b))
    .flatMap((f) => cut(f, piece))
    .filter((f) => overlaps(reach, f.b));
  return {
    near,
    key: piece.id + "|" + near.map((f) => f.id + f.key).join("|"),
  };
}
// Nearly coincident edges can break the sweep. Retry on a coarser grid.
function robust(
  run: (snap: (p: MultiPolygon) => MultiPolygon) => MultiPolygon,
) {
  for (const digits of [0, 9, 7])
    try {
      return run((p) =>
        digits
          ? p.map((poly) =>
              poly.map((r) =>
                r.map(([x, y]): Pair => [
                  +x.toFixed(digits),
                  +y.toFixed(digits),
                ]),
              ),
            )
          : p,
      );
    } catch {
      continue;
    }
  throw Error("Could not clip the land");
}
export const bare = (piece: Piece, near: Fill[]) =>
  near.length
    ? robust((snap) =>
        clip.difference(snap(piece.mask), ...near.map((f) => snap([f.poly]))),
      )
    : piece.mask;
// The part of a piece that the fills cover.
export const covered = (piece: Piece, near: Fill[]) =>
  near.length
    ? robust((snap) =>
        clip.intersection(
          snap(piece.mask),
          near.flatMap((f) => snap([f.poly])),
        ),
      )
    : [];

// Diameter in kilometres of the largest circle that fits, up to a limit.
export function thickness(poly: Polygon, limit: number) {
  const [w, s, e, n] = bounds([poly]);
  const ky = 110.57,
    kx = 111.32 * Math.cos(((s + n) / 2) * (Math.PI / 180));
  const rings = poly.map((r) => r.map(([x, y]) => [x * kx, y * ky]));
  const clearance = (x: number, y: number) => {
    let odd = false,
      best = Infinity;
    for (const r of rings)
      for (let i = 1; i < r.length; i++) {
        const [a, b] = r[i - 1],
          [c, d] = r[i];
        if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
          odd = !odd;
        const u = c - a,
          v = d - b;
        const t = Math.min(
          1,
          Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v) || 0),
        );
        best = Math.min(best, Math.hypot(x - a - t * u, y - b - t * v));
      }
    return odd ? best : -best;
  };
  // Split only the cells that could still hold a larger circle.
  const size = Math.max(0.5, Math.min((e - w) * kx, (n - s) * ky) / 2);
  type Cell = { x: number; y: number; h: number; d: number };
  let best = 0;
  let cells: Cell[] = [];
  const cell = (x: number, y: number, h: number): Cell => {
    const d = clearance(x, y);
    best = Math.max(best, d);
    return { x, y, h, d };
  };
  for (let x = w * kx; x < e * kx; x += size)
    for (let y = s * ky; y < n * ky; y += size)
      cells.push(cell(x + size / 2, y + size / 2, size / 2));
  while (cells.length && best * 2 < limit) {
    cells = cells
      .filter((c) => c.d + c.h * Math.SQRT2 > best + 0.05)
      .flatMap(({ x, y, h }) =>
        [-1, 1].flatMap((i) =>
          [-1, 1].map((j) => cell(x + (i * h) / 2, y + (j * h) / 2, h / 2)),
        ),
      );
  }
  return Math.min(limit, best * 2);
}
