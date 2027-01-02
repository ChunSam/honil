// Resolve each reviewed archipelago to the polity that paints its reference
// point. Usage: node scripts/build-island-groups.ts
// The full run takes over ten minutes. To change groups of a few years only,
// run --part START END for ranges that together cover every changed group,
// in parallel, then --join. Groups outside the ranges keep their stored spans.
import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import clip, { type MultiPolygon, type Polygon } from "polygon-clipping";
import { detailedLand } from "./build-land.ts";
import { displayStates, draw, useStep } from "./boundaries/states.ts";
import { area, bounds, overlaps } from "./remaining/measure.ts";
import { pieceKey } from "../src/data/island-groups.ts";
import {
  inRing,
  joinGroupParts,
  type Group,
  type GroupPart,
  type Span,
} from "./island-groups.ts";

const PARTS = "coverage/island-groups";
const FILE = "src/data/island-groups.json";
const args = process.argv.slice(2);
const { coast, groups } = JSON.parse(
  readFileSync("data-src/island-groups.json", "utf8"),
) as { coast: string; groups: Group[] };
function save(data: Omit<GroupPart, "from" | "to">) {
  const result = {
    coast,
    groups: groups.map(
      ({ id, name_ko, sources, confidence, reviewed, note_ko }) => ({
        id,
        name_ko,
        sources,
        confidence,
        reviewed,
        note_ko,
        spans: data.spans[id] ?? [],
      }),
    ),
    rings: data.rings,
  };
  writeFileSync(FILE, JSON.stringify(result) + "\n");
  console.log(Object.keys(data.rings).length + " outlines");
}
if (args[0] === "--join") {
  const parts = readdirSync(PARTS).map(
    (name) => JSON.parse(readFileSync(`${PARTS}/${name}`, "utf8")) as GroupPart,
  );
  save(joinGroupParts(groups, JSON.parse(readFileSync(FILE, "utf8")), parts));
  process.exit();
}
const range =
  args[0] === "--part" ? args.slice(1, 3).map(Number) : [-Infinity, Infinity];
assert(range[0] <= range[1]);
useStep("fit");
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
// Split agreements may list an island twice, but never for the same year.
for (const g of groups)
  for (const id of g.members) {
    assert(land[id], "unknown island " + id);
    const others = groups.filter((o) => o !== g && o.members.includes(id));
    for (const o of others)
      assert(
        o.end < g.start || o.start > g.end,
        `island ${id} in ${g.id} and ${o.id}`,
      );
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
// Overlays and agreements can start inside an epoch.
const years = groups.flatMap((g) => [g.start, g.end]);
for (const e of displayStates(
  Math.max(range[0], Math.min(...years)),
  Math.min(range[1], Math.max(...years)),
  groups,
)) {
  const year = e.start;
  if (!groups.some((g) => g.start <= e.end && g.end >= year)) continue;
  const shown = draw(e, "fit");
  const fills = shown.flatMap(({ geometry: g, properties: p }) =>
    (
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon
    ).map((poly) => ({
      id: p.id,
      name: p.name,
      poly,
      b: bounds([poly]),
      overlay: p.source === "overlay",
    })),
  );
  for (const g of groups) {
    const from = Math.max(year, g.start),
      to = Math.min(e.end, g.end);
    if (from > to) continue;
    const owner = fills.find(
      ({ poly: [shell, ...holes] }) =>
        inRing(g.follow, shell) && !holes.some((h) => inRing(g.follow, h)),
    );
    if (!owner || (g.owners && !g.owners.includes(owner.id))) {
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
        // A reviewed overlay outranks a draft outline.
        if (f.overlay || !replaceable(f.poly as Polygon, f.b, whole))
          drop.delete(f);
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
console.log(Math.round(total) + " km²");
const made = { spans: Object.fromEntries(spans), rings: outlines };
if (args[0] === "--part") {
  mkdirSync(PARTS, { recursive: true });
  const [from, to] = range;
  writeFileSync(
    `${PARTS}/${from}-${to}.json`,
    JSON.stringify({ from, to, ...made }),
  );
} else save(made);
