// Paint the bare ground that coast detours could not reach.
// A patch is drawn as an extra part of one country. It is used only where the
// ground touches that country alone, or where the fit took it from that
// country. Ground touching several countries, ground 12 km or thicker and
// wholly bare islands stay blank: rule 3, amended 2026-12-21.
// Usage: node scripts/build-coast-patches.ts [--from YEAR]
// Run after build-coast-detours.ts, with the same --from.
// --part START END builds only those years, for boundaries/join-coasts.ts.
import { FIT_PERIODS } from "../src/data/fit-periods.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import type { Pair, Polygon } from "polygon-clipping";
import { locate, type CoastDetours } from "../src/data/coast-detours.ts";
import loaded from "../src/data/coast-detours.json" with { type: "json" };
import built from "../src/data/island-groups.json" with { type: "json" };
import { isHeld } from "../src/data/held-islands.ts";
import { firstCrossing } from "../src/globe/ring-check.ts";
import { area, bounds, intersect, overlaps } from "./remaining/measure.ts";
import {
  bare,
  covered,
  fillsOf,
  nearby,
  pieces,
  thickness,
  type Fill,
} from "./boundaries/bare-land.ts";
import { auditBudget } from "./boundaries/budget.ts";
import { joinTiles } from "./boundaries/join-tiles.ts";
import {
  fromYear,
  keepBefore,
  partFile,
  partYears,
} from "./boundaries/resume.ts";
import { displayStates, draw, useStep } from "./boundaries/states.ts";

const FILE = "src/data/coast-detours.json";
const NARROW = 1.2,
  WIDE = 12;
const pace = auditBudget();
// The audit helpers draw from this same object: measure without old patches.
const data = loaded as unknown as CoastDetours;
// Production hides draft island groups, so measure without them. An approved
// group already paints its islands.
const spans = built.groups.flatMap((g) =>
  g.spans.map((s) => ({ start: s.from, end: s.to })),
);
built.groups = built.groups.filter((g) => g.reviewed);
const part = partYears(process.argv);
const kept = keepBefore(
  data,
  (part ? [part] : FIT_PERIODS).flatMap(([a, b]) => displayStates(a, b, spans)),
  fromYear(process.argv),
);
delete data.patches;
for (const s of data.states) delete s.patches;
useStep("detours");

// Rounding can make a thin ring cross itself. Then keep more digits.
function round(poly: Polygon): Polygon {
  for (let digits = 6; ; digits++) {
    const out = poly.map((r) =>
      r.map(([x, y]): Pair => [+x.toFixed(digits), +y.toFixed(digits)]),
    );
    if (digits > 9 || !out.some((r) => firstCrossing(r))) return out;
  }
}
// The country that painted most of this ground before the fit.
function formerOwner(gap: Polygon, old: Fill[]) {
  let best: string | undefined,
    most = 0.5;
  for (const f of old) {
    if (!overlaps(bounds([gap]), f.b)) continue;
    const km2 = area(intersect([gap], [f.poly]));
    if (km2 > most) [best, most] = [f.id, km2];
  }
  return best;
}

type Found = { id: string; poly: Polygon }[];
// Ground cut by a 4-degree tile line is judged only after joining the tiles,
// or a corner of a wide blank area would pass as a narrow strip.
type Edge = { poly: Polygon; wide: number; ids: string[]; root: string };
const cache = new Map<string, { found: Found; edges: Edge[] }>();
const onTile = (poly: Polygon) =>
  poly[0].some(
    ([x, y], i) =>
      i > 0 &&
      ((x === poly[0][i - 1][0] && x % 4 === 0) ||
        (y === poly[0][i - 1][1] && y % 4 === 0)),
  );
// Whether the ground lies between a hole of this country and open water.
function onInlandSea(poly: Polygon, id: string, fills: Fill[]) {
  const b = bounds([poly]);
  const own = fills.filter((f) => f.id === id && overlaps(b, f.b));
  let hole = false,
    water = false;
  for (const ring of poly)
    for (let i = 1; i < ring.length; i++) {
      const [u, v] = [ring[i - 1], ring[i]];
      if ([0, 1].some((k) => u[k] === v[k] && u[k] % 4 === 0)) continue;
      const middle: Pair = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
      const at = own.flatMap((f) =>
        f.poly.flatMap((r, k) => (locate(r, middle) >= 0 ? [k] : [])),
      );
      if (at.includes(0)) return false;
      if (at.length) hole = true;
      else water = true;
    }
  return hole && water;
}
const joined = new Map<string, Found>();
const patches = [...kept.patches] as Polygon[];
const patchIds = new Map(patches.map((p, i) => [JSON.stringify(p), i]));
const states: CoastDetours["states"] = [...kept.states];
const notes: unknown[] = [];
for (const e of kept.todo) {
  const fills = fillsOf(draw(e, "detours"));
  const old = fillsOf(draw(e, "before"));
  const rows: Record<string, number[]> = {};
  const add = ({ id, poly }: Found[number]) => {
    const k = JSON.stringify(poly);
    let index = patchIds.get(k);
    if (index === undefined) {
      index = patches.length;
      patches.push(poly);
      patchIds.set(k, index);
    }
    (rows[id] ??= []).push(index);
  };
  const edges: Edge[] = [];
  for (const piece of pieces) {
    if (isHeld(piece.id, e.start)) continue;
    const { near, key } = nearby(piece, fills);
    const prior = nearby(piece, old);
    const pair = key + "||" + prior.key;
    let cached = cache.get(pair);
    if (!cached) {
      await pace();
      const found: Found = [];
      const edge: Edge[] = [];
      // Ground that the fit took away goes back to its former owner first.
      const given: Fill[] = [];
      if (key !== prior.key && prior.near.length) {
        const painted = covered(piece, prior.near);
        if (painted.length)
          for (const g of bare({ ...piece, mask: painted }, near)) {
            if (area([g]) < 0.5 || thickness(g, 40) < NARROW) continue;
            const b = bounds([g]);
            const id = formerOwner(g, prior.near);
            if (!id) {
              notes.push({ year: e.start, box: b, km2: Math.round(area([g])) });
              continue;
            }
            const poly = round(g);
            found.push({ id, poly });
            given.push({ id, poly, b, key: JSON.stringify(b) });
          }
      }
      // Then narrow ground that touches one country only.
      const all = [...near, ...given];
      const gaps = bare(piece, all).filter((g) => area([g]) >= 0.5);
      for (const g of gaps) {
        const km2 = area([g]);
        if (piece.whole && km2 > piece.km2 * 0.98) continue;
        const wide = thickness(g, 40);
        const ids = new Set(
          all
            .filter((f) =>
              g[0].some((p) => f.poly.some((r) => locate(r, p) >= 0)),
            )
            .map((f) => f.id),
        );
        if (!piece.whole && onTile(g)) {
          edge.push({
            poly: g,
            wide,
            ids: [...ids],
            root: piece.id.split("/")[0],
          });
          continue;
        }
        if (wide < NARROW || wide >= WIDE) continue;
        const id =
          ids.size === 1
            ? [...ids][0]
            : ids.size
              ? undefined
              : formerOwner(g, prior.near);
        if (id) found.push({ id, poly: round(g) });
      }
      cache.set(pair, (cached = { found, edges: edge }));
    }
    cached.found.forEach(add);
    edges.push(...cached.edges);
  }
  // Join the cut ground of each land mass and judge every joined area whole.
  const roots = new Map<string, Edge[]>();
  for (const g of edges) roots.set(g.root, [...(roots.get(g.root) ?? []), g]);
  for (const list of roots.values()) {
    const key = JSON.stringify(list.map((g) => [g.poly, g.ids]));
    let found = joined.get(key);
    if (!found) {
      await pace();
      found = [];
      const areas = joinTiles(list, WIDE);
      const judged = new Set(areas.flatMap(({ parts }) => parts));
      for (const { poly: whole, parts } of areas) {
        const wide = thickness(whole, 40);
        if (wide < NARROW || wide >= WIDE) continue;
        const ids = new Set(parts.flatMap((g) => g.ids));
        if (ids.size !== 1) continue;
        const [id] = ids;
        for (const g of parts) found.push({ id, poly: round(g.poly) });
      }
      // A country round an inland sea has that shore as a hole, where detours
      // do not work. One broad stretch must not leave the whole shore blank.
      for (const g of list) {
        if (judged.has(g) || g.wide < NARROW || g.wide >= WIDE) continue;
        if (g.ids.length === 1 && onInlandSea(g.poly, g.ids[0], fills))
          found.push({ id: g.ids[0], poly: round(g.poly) });
      }
      joined.set(key, found);
    }
    found.forEach(add);
  }
  const detours =
    data.states.find(
      (s) => e.start >= s.from && e.start <= s.to && s.theory === e.theory,
    )?.rows ?? {};
  const last = states.at(-1);
  if (
    last &&
    last.to === e.start - 1 &&
    last.theory === e.theory &&
    JSON.stringify(last.rows) === JSON.stringify(detours) &&
    JSON.stringify(last.patches) === JSON.stringify(rows)
  )
    last.to = e.end;
  else
    states.push({
      from: e.start,
      to: e.end,
      ...(e.theory && { theory: e.theory }),
      rows: detours,
      patches: rows,
    });
  console.log(e.start, Object.values(rows).flat().length, patches.length);
}
mkdirSync("coverage/boundaries", { recursive: true });
writeFileSync(
  part ? partFile("patches", ...part) : FILE,
  JSON.stringify({ ...data, patches, states }) + "\n",
);
writeFileSync(
  `coverage/boundaries/patches-unowned${part ? "-" + part.join("-") : ""}.json`,
  JSON.stringify(notes, null, 1),
);
console.log(patches.length + " patches");
