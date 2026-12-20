// List land that stays unpainted over a whole period.
// Usage: node scripts/boundaries/period-gaps.ts START END [--before]
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import clip, { type MultiPolygon, type Polygon } from "polygon-clipping";
import { detailedLand } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeDisplayYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { fitsWholeCoast, isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import built from "../../src/data/island-groups.json" with { type: "json" };
import {
  setIslandGroups,
  type IslandGroups,
} from "../../src/data/island-groups.ts";
import { epochs } from "../remaining/fingerprint.ts";
import {
  area,
  bounds,
  intersect,
  overlaps,
  width,
} from "../remaining/measure.ts";
import { auditBudget } from "./budget.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const atlas = read("base/coast.json");
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
// Work on islands whole and on continents in four-degree tiles. Three screen
// pixels at altitude 0.08 cover about 1.8 km.
type Piece = { id: string; mask: MultiPolygon; km2: number; whole: boolean };
const pieces: Piece[] = [];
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
const pace = auditBudget();
// Reuse each fill cut to a padded ten-degree block. The key of the local
// outline also lets unchanged coasts survive a distant border change.
const local = new Map<string, { poly: Polygon; key: string }[]>();
type Fill = {
  id: string;
  poly: Polygon;
  b: ReturnType<typeof bounds>;
  key: string;
};
function cut(f: Fill, piece: Piece) {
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
type Gap = { km2: number; wide: number; box: number[]; near: string[] };
const cache = new Map<string, Gap[]>();
const islands = new Map<string, { from: number; to: number; gap: Gap }[]>();
const strips = new Map<string, { from: number; to: number; gap: Gap }[]>();
if (!process.argv.includes("--before"))
  setIslandGroups(built as IslandGroups, true);
for (const e of epochs().filter((e) => e.end >= from && e.start <= to)) {
  const year = Math.max(e.start, from);
  const shown = shoreFit(
    displayBorders(
      mergeDisplayYear(
        toPolities(read("base/" + e.file)),
        overlays,
        year,
        new Set(),
      ),
    ),
    (x, y) => isLand(atlas, x, y),
    !process.argv.includes("--before") && fitsWholeCoast(year),
  );
  const fills = shown.flatMap(({ geometry: g, properties: p }) =>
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
  for (const piece of pieces) {
    const [w, s, a, n] = bounds(piece.mask);
    const reach: ReturnType<typeof bounds> = [
      w - 0.05,
      s - 0.05,
      a + 0.05,
      n + 0.05,
    ];
    const near = fills
      .filter((f) => overlaps(reach, f.b))
      .flatMap((f) => cut(f, piece))
      .filter((f) => overlaps(reach, f.b));
    const key = piece.id + "|" + near.map((f) => f.id + f.key).join("|");
    let gaps = cache.get(key);
    if (!gaps) {
      await pace();
      const rest = near.length
        ? clip.difference(piece.mask, ...near.map((f) => [f.poly]))
        : piece.mask;
      gaps = rest
        .map((g) => {
          const b = bounds([g]);
          return {
            km2: area([g]),
            wide: width([g]),
            box: b,
            near: [
              ...new Set(
                near
                  .filter((f) =>
                    overlaps(
                      [b[0] - 0.02, b[1] - 0.02, b[2] + 0.02, b[3] + 0.02],
                      f.b,
                    ),
                  )
                  .map((f) => f.id),
              ),
            ],
          };
        })
        .filter((g) => g.km2 >= 3 && g.wide >= 0.9);
      cache.set(key, gaps);
    }
    for (const gap of gaps) {
      const untouched = piece.whole && gap.km2 > piece.km2 * 0.999;
      const target = untouched ? islands : strips;
      const id = untouched
        ? piece.id
        : piece.id + ":" + gap.box.map((v) => v.toFixed(2)).join();
      const list = target.get(id) ?? [];
      const last = list.at(-1);
      if (last && last.gap === gap) last.to = Math.min(e.end, to);
      else list.push({ from: year, to: Math.min(e.end, to), gap });
      target.set(id, list);
    }
  }
  console.log(year, islands.size, strips.size, cache.size);
}
const dump = (m: typeof islands) =>
  [...m].map(([id, spans]) => ({
    id,
    spans: spans.map(({ from, to, gap }) => ({ from, to, ...gap })),
  }));
writeFileSync(
  `coverage/boundaries/gaps-${from}-${to}${process.argv.includes("--before") ? "-before" : ""}.json`,
  JSON.stringify({ islands: dump(islands), strips: dump(strips) }),
);
