// Copy the outline of islands that the coast fit must leave as they were. Reasons and sources: data-src/held-islands.json.
// Usage: node scripts/build-held-islands.ts
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import clip, { type Pair, type Polygon } from "polygon-clipping";
import { land } from "./boundaries/bare-land.ts";
import { bounds, overlaps } from "./remaining/measure.ts";

type Box = [number, number, number, number];
type Held = { mask: number; from: number; to: number; at: [number, number] };
const source = JSON.parse(readFileSync("data-src/held-islands.json", "utf8"));
// Take in the water round the island, up to about 300 m and never other land.
const REACH = 0.003;
function around(mask: number) {
  const island = land[mask] as Polygon;
  const ring = island[0];
  const strips = ring.slice(1).map((b, i): Polygon => {
    const a = ring[i];
    const [x, y] = [b[0] - a[0], b[1] - a[1]];
    const k = REACH / Math.hypot(x, y);
    const [u, v] = [x * k, y * k];
    const at = (p: Pair, s: number, t: number): Pair => [
      +(p[0] + s * u - t * v).toFixed(6),
      +(p[1] + s * v + t * u).toFixed(6),
    ];
    const one = at(a, -1, -1);
    return [[one, at(b, 1, -1), at(b, 1, 1), at(a, -1, 1), one]];
  });
  const [w, s, e, n] = bounds([island]);
  const reach: Box = [w - 0.01, s - 0.01, e + 0.01, n + 0.01];
  const others = land.filter(
    (p, i) => i !== mask && overlaps(reach, bounds([p])),
  ) as Polygon[];
  const area = clip.union([ring], ...strips);
  return others.length ? clip.difference(area, ...others) : area;
}
const islands = source.islands.map(({ mask, from, to, at: [x, y] }: Held) => {
  const ring = land[mask][0];
  const [u, v] = [x + 1e-4, y + 1e-4];
  const spot = [
    [
      [x, y],
      [u, y],
      [u, v],
      [x, v],
      [x, y],
    ],
  ] as [number, number][][];
  assert(clip.intersection([ring], spot).length, `Mask ${mask} moved`);
  assert(from <= to);
  return { mask, from, to, area: around(mask) };
});
writeFileSync("src/data/held-islands.json", JSON.stringify({ islands }) + "\n");
console.log(islands.length + " held islands");
