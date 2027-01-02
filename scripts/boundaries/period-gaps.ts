// List land that stays unpainted over a whole period, and land that the fit
// stopped painting.
// Usage: node scripts/boundaries/period-gaps.ts START END [--before]
// Ground that a tile line cuts is judged whole. "one" and "several" count
// ground under 40 km wide that touches one country or more.
import { strict as assert } from "node:assert";
import { writeFileSync } from "node:fs";
import type { Polygon } from "polygon-clipping";
import { locate } from "../../src/data/coast-detours.ts";
import { area, bounds } from "../remaining/measure.ts";
import {
  bare,
  covered,
  fillsOf,
  nearby,
  pieces,
  thickness,
} from "./bare-land.ts";
import { auditBudget } from "./budget.ts";
import { joinTiles } from "./join-tiles.ts";
import { displayStates, draw, useStep } from "./states.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
const before = process.argv.includes("--before");
// Three screen pixels at altitude 0.08.
const RULE = 1.8;
const pace = auditBudget();
type Gap = {
  km2: number;
  wide: number;
  box: number[];
  near: string[];
  poly?: Polygon;
};
type Spans = Map<string, { from: number; to: number; gap: Gap }[]>;
const islands: Spans = new Map(),
  strips: Spans = new Map(),
  lost: Spans = new Map();
const cache = new Map<string, Gap[]>();
const areas = new Map<string, Gap[]>();
const losses = new Map<string, Gap[]>();
const counts = [];
useStep("detours");
for (const e of displayStates(from, to)) {
  const fills = fillsOf(draw(e, before ? "before" : "detours"));
  const old = before ? [] : fillsOf(draw(e, "before"));
  const count = { year: e.start, islands: 0, one: 0, several: 0, lost: 0 };
  const cut = new Map<string, Gap[]>();
  const add = (id: string, gap: Gap) => {
    if (gap.wide < 40 && gap.near.length)
      count[gap.near.length > 1 ? "several" : "one"]++;
    keep(strips, id, gap, e);
  };
  for (const piece of pieces) {
    const { near, key } = nearby(piece, fills);
    let gaps = cache.get(key);
    if (!gaps) {
      await pace();
      gaps = bare(piece, near)
        .filter((g) => area([g]) >= 3)
        .map((g) => ({
          km2: area([g]),
          wide: thickness(g, 40),
          box: bounds([g]),
          poly: g,
          near: [
            ...new Set(
              near
                .filter((f) =>
                  g[0].some((p) => f.poly.some((r) => locate(r, p) >= 0)),
                )
                .map((f) => f.id),
            ),
          ],
        }))
        .filter((g) => g.wide >= RULE);
      cache.set(key, gaps);
    }
    for (const gap of gaps) {
      // A detour just offshore may graze an island.
      const untouched = piece.whole && gap.km2 > piece.km2 * 0.98;
      if (untouched) {
        count.islands++;
        keep(islands, piece.id, gap, e);
      } else if (piece.whole) add(piece.id, gap);
      else {
        const root = piece.id.split("/")[0];
        cut.set(root, [...(cut.get(root) ?? []), gap]);
      }
    }
    if (before) continue;
    const prior = nearby(piece, old);
    const pair = key + "||" + prior.key;
    let gone = losses.get(pair);
    if (!gone) {
      gone = [];
      if (key !== prior.key && prior.near.length) {
        await pace();
        const painted = covered(piece, prior.near);
        if (painted.length)
          gone = bare({ ...piece, mask: painted }, near)
            .filter((g) => area([g]) >= 3)
            .map((g) => ({
              km2: area([g]),
              wide: thickness(g, 40),
              box: bounds([g]),
              near: [],
            }))
            .filter((g) => g.wide >= RULE);
      }
      losses.set(pair, gone);
    }
    for (const gap of gone) {
      count.lost++;
      keep(lost, piece.id, gap, e);
    }
  }
  for (const [root, list] of cut)
    for (const gap of whole(root, list)) add(root, gap);
  counts.push(count);
  console.log(JSON.stringify(count));
}
// Judge each area whole, and reuse it while its parts stay the same.
function whole(root: string, list: Gap[]): Gap[] {
  const key = root + list.map(({ box, km2 }) => box.join() + km2).join("|");
  let found = areas.get(key);
  if (!found) {
    found = joinTiles(
      list.map((g) => ({ ...g, poly: g.poly! })),
      40,
    ).map(({ poly, parts }) => ({
      km2: area([poly]),
      wide: Math.max(...parts.map(({ wide }) => wide)),
      box: bounds([poly]),
      near: [...new Set(parts.flatMap(({ near }) => near))],
    }));
    areas.set(key, found);
  }
  return found;
}
function keep(
  target: Spans,
  piece: string,
  gap: Gap,
  e: { start: number; end: number },
) {
  const id = piece + ":" + gap.box.map((v) => v.toFixed(2)).join();
  const list = target.get(id) ?? [];
  const last = list.at(-1);
  if (last && last.gap === gap) last.to = e.end;
  else list.push({ from: e.start, to: e.end, gap });
  target.set(id, list);
}
const dump = (m: Spans) =>
  [...m].map(([id, spans]) => ({
    id,
    spans: spans.map(({ from, to, gap }) => ({
      from,
      to,
      ...gap,
      poly: undefined,
    })),
  }));
writeFileSync(
  `coverage/boundaries/gaps-${from}-${to}${before ? "-before" : ""}.json`,
  JSON.stringify({
    counts,
    islands: dump(islands),
    strips: dump(strips),
    lost: dump(lost),
  }),
);
