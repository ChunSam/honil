// Resolve each reviewed archipelago to the polity that paints its reference
// point. Usage: node scripts/build-island-groups.ts
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import clip, { type MultiPolygon, type Polygon } from "polygon-clipping";
import { toPolities } from "../src/data/loader.ts";
import { mergeDisplayYear, runtimeOverlays } from "../src/data/merge.ts";
import { displayBorders } from "../src/globe/border-display.ts";
import { fitsWholeCoast, isLand, shoreFit } from "../src/globe/shore-fit.ts";
import { detailedLand } from "./build-land.ts";
import { epochs } from "./remaining/fingerprint.ts";
import { area, bounds, overlaps } from "./remaining/measure.ts";
import { pieceKey } from "../src/data/island-groups.ts";
import { inRing, type Group, type Span } from "./island-groups.ts";

const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const { coast, groups } = JSON.parse(
  readFileSync("data-src/island-groups.json", "utf8"),
) as { coast: string; groups: Group[] };
const atlas = read("base/coast.json");
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
const seen = new Set<number>();
for (const id of groups.flatMap((g) => g.members)) {
  assert(land[id], "unknown island " + id);
  assert(!seen.has(id), "island in two groups " + id);
  seen.add(id);
}
// Whole islands only. A patch must keep the edge it shares with a fill.
// Drop bends below 0.002 degrees, about a third of a pixel at full zoom.
function simplify(ring: number[][]) {
  const kept = new Set([0, ring.length - 1]);
  const far = ring.reduce(
    (best, [x, y], i) => {
      const d = Math.hypot(x - ring[0][0], y - ring[0][1]);
      return d > best.d ? { d, i } : best;
    },
    { d: 0, i: 0 },
  ).i;
  kept.add(far);
  const stack = [
    [0, far],
    [far, ring.length - 1],
  ];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [x, y] = ring[a],
      dx = ring[b][0] - x,
      dy = ring[b][1] - y,
      length = Math.hypot(dx, dy) || 1;
    let worst = 0.002,
      at = 0;
    for (let i = a + 1; i < b; i++) {
      const d =
        Math.abs((ring[i][0] - x) * dy - (ring[i][1] - y) * dx) / length;
      if (d > worst) [worst, at] = [d, i];
    }
    if (!at) continue;
    kept.add(at);
    stack.push([a, at], [at, b]);
  }
  return kept.size < 4 ? ring : ring.filter((_, i) => kept.has(i));
}
// Store each distinct outline once. Whole islands use their land index.
const rings = new Map<string, string>();
const outlines: Record<string, number[][]> = {};
let total = 0;
function keep(prefix: string, [shell]: Polygon) {
  const round = (v: number) => Math.round(v * 1e4) / 1e4;
  // Four decimals keep about eleven metres. The ocean mesh draws the coast.
  let ring = (prefix.endsWith("-") ? shell : simplify(shell)).map((p) =>
    p.map(round),
  );
  ring = ring.filter((p, i) => !i || p.join() !== ring[i - 1].join());
  // globe.gl expects clockwise shells, as in the land source.
  const turn = ring.reduce((sum, [x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * y;
  }, 0);
  if (turn > 0) ring.reverse();
  const key = prefix + JSON.stringify(ring);
  let id = rings.get(key);
  if (!id) {
    id = prefix.endsWith("-") ? prefix + rings.size : prefix;
    rings.set(key, id);
    outlines[id] = ring;
    total += area([[ring as [number, number][]]]);
  }
  return id;
}
const landBounds = land.map((p) => bounds([p]));
const covered = new Map<string, boolean>();
function replaceable(
  poly: Polygon,
  box: ReturnType<typeof bounds>,
  whole: Set<number>,
) {
  if (box[2] - box[0] > 4 || box[3] - box[1] > 4) return false;
  const others = land.flatMap((_, id) =>
    !whole.has(id) && overlaps(box, landBounds[id]) ? [id] : [],
  );
  const key = JSON.stringify([poly, others]);
  let found = covered.get(key);
  if (found === undefined) {
    const lost = others.reduce(
      (sum, id) => sum + area(clip.intersection(poly, land[id])),
      0,
    );
    covered.set(key, (found = lost < 1));
  }
  return found;
}
const spans = new Map<string, Span[]>(groups.map((g) => [g.id, []]));
for (const e of epochs().filter((e) => e.end >= 1800 && e.start <= 1913)) {
  // Agreements can start inside an epoch, so also sample each group start.
  const year = Math.max(e.start, 1800);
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
    fitsWholeCoast(year),
  );
  const fills = shown.flatMap(({ geometry: g, properties: p }) =>
    (
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon
    ).map((poly) => ({ id: p.id, name: p.name, poly, b: bounds([poly]) })),
  );
  for (const g of groups) {
    const from = Math.max(year, g.start),
      to = Math.min(e.end, g.end, 1913);
    if (from > to) continue;
    const owner = fills.find(
      ({ poly: [shell, ...holes] }) =>
        inRing(g.follow, shell) && !holes.some((h) => inRing(g.follow, h)),
    );
    if (!owner) {
      console.log("no owner", g.id, from, to);
      continue;
    }
    const touching = new Map(
      g.members.map((id) => {
        const box = bounds([land[id]]);
        return [
          id,
          fills.filter(
            (f) =>
              overlaps(box, f.b) &&
              clip.intersection(land[id], f.poly as Polygon).length,
          ),
        ];
      }),
    );
    // Another owner on an island makes the rest a question of evidence.
    const whole = new Set(
      g.members.filter((id) =>
        touching.get(id)!.every((f) => f.id === owner.id),
      ),
    );
    const usable = [...whole];
    // Swap a rough piece for true outlines when it covers nothing else.
    // Repeat because one refusal can keep a piece shared by two islands.
    const drop = new Set(usable.flatMap((id) => touching.get(id)!));
    for (let size = -1; size !== drop.size;) {
      size = drop.size;
      for (const f of drop)
        if (!replaceable(f.poly as Polygon, f.b, whole)) drop.delete(f);
      for (const id of whole)
        if (touching.get(id)!.some((f) => !drop.has(f))) whole.delete(id);
    }
    const islands = usable.flatMap((id) =>
      whole.has(id)
        ? [keep(String(id), land[id])]
        : clip
            .difference(
              land[id],
              ...touching.get(id)!.map((f) => f.poly as Polygon),
            )
            .filter((rest) => area([rest]) >= 2)
            .map((rest) => keep(id + "-", rest)),
    );
    const replaces = [...drop].map((f) => pieceKey(f.poly[0])).sort();
    if (!islands.length) continue;
    const list = spans.get(g.id)!,
      last = list.at(-1);
    if (
      last &&
      last.to === from - 1 &&
      last.owner === owner.id &&
      last.islands.join() === islands.join() &&
      last.replaces.join() === replaces.join()
    )
      last.to = to;
    else list.push({ from, to, owner: owner.id, islands, replaces });
    if (!last || last.owner !== owner.id)
      console.log(g.id, from, owner.name, islands.length);
  }
}
writeFileSync(
  "src/data/island-groups.json",
  JSON.stringify({
    coast,
    groups: groups.map(({ id, name_ko, sources, confidence, reviewed }) => ({
      id,
      name_ko,
      sources,
      confidence,
      reviewed,
      spans: spans.get(id)!,
    })),
    rings: outlines,
  }) + "\n",
);
console.log(rings.size + " outlines", Math.round(total) + " km²");
