// Extend a country to the real coast where the source drew its shore inland.
// Only bare ground that touches one country and the sea is used.
// Usage: node scripts/build-coast-detours.ts [--from YEAR]
// --from keeps the generated states before YEAR in build order.
// --part START END builds only those years, for boundaries/join-coasts.ts.
import { FIT_PERIODS } from "../src/data/fit-periods.ts";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import clip, { type Pair, type Polygon } from "polygon-clipping";
import { detour, locate } from "../src/data/coast-detours.ts";
import type { CoastDetours, Detour } from "../src/data/coast-detours.ts";
import built from "../src/data/island-groups.json" with { type: "json" };
import { isHeld } from "../src/data/held-islands.ts";
import { firstCrossing } from "../src/globe/ring-check.ts";
import { auditBudget } from "./boundaries/budget.ts";
import {
  bare,
  fillsOf,
  nearby,
  pieces,
  thickness,
  type Fill,
} from "./boundaries/bare-land.ts";
import {
  fromYear,
  keepBefore,
  partFile,
  partYears,
} from "./boundaries/resume.ts";
import { displayStates, draw, useStep } from "./boundaries/states.ts";
import { area, bounds, intersect, overlaps } from "./remaining/measure.ts";

// Three screen pixels are 1.8 km. Start lower so that both sides of the rule
// are covered. Wider ground is a question of evidence, not of drawing.
const NARROW = 1.2,
  WIDE = 12;
const pace = auditBudget();
useStep("islands");

const landBoxes = pieces.map((p) => bounds(p.mask));
// Clipping a continent for every patch is slow, so cut it to a box first.
function windowed(poly: Polygon, [w, s, e, n]: ReturnType<typeof bounds>) {
  return poly.flatMap((ring): Pair[][] => {
    let points = ring.slice(1);
    for (const [axis, limit, sign] of [
      [0, w, 1],
      [0, e, -1],
      [1, s, 1],
      [1, n, -1],
    ]) {
      const out: Pair[] = [];
      for (const [i, b] of points.entries()) {
        const a = points[(i || points.length) - 1];
        const u = (a[axis] - limit) * sign,
          v = (b[axis] - limit) * sign;
        if (u > 0 !== v > 0) {
          const t = u / (u - v);
          out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        }
        if (v > 0) out.push(b);
      }
      points = out;
    }
    return points.length > 2 ? [[...points, points[0]]] : [];
  });
}
function common(patch: Pair[], poly: Polygon) {
  const [w, s, e, n] = bounds([[patch]]);
  const local = windowed(poly, [w - 0.01, s - 0.01, e + 0.01, n + 0.01]);
  return local.length ? area(intersect([[patch]], [local])) : 0;
}
const sha = (v: unknown) =>
  createHash("sha1").update(JSON.stringify(v)).digest("base64");
const ccw = (ring: Pair[]) =>
  ring.reduce((sum, [x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * y;
  }, 0) > 0;
const round = (v: number, d: number) => +v.toFixed(d);

function simplify(points: Pair[], tolerance: number) {
  const keep = new Set([0, points.length - 1]);
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [x, y] = points[a],
      dx = points[b][0] - x,
      dy = points[b][1] - y,
      length = Math.hypot(dx, dy);
    let worst = tolerance,
      at = 0;
    for (let i = a + 1; i < b; i++) {
      const u = points[i][0] - x,
        v = points[i][1] - y;
      const d = length ? Math.abs(u * dy - v * dx) / length : Math.hypot(u, v);
      if (d > worst) [worst, at] = [d, i];
    }
    if (!at) continue;
    keep.add(at);
    stack.push([a, at], [at, b]);
  }
  return points.filter((_, i) => keep.has(i));
}
// Move inner points off the land. The ocean mesh draws the exact coast.
function outward(points: Pair[], side: number, by: number) {
  return points.slice(1, -1).map(([x, y], i): Pair => {
    const [a, b] = points[i],
      [c, d] = points[i + 2];
    const k = Math.cos((y * Math.PI) / 180);
    const p = Math.hypot((x - a) * k, y - b) || 1,
      q = Math.hypot((c - x) * k, d - y) || 1;
    let u = (y - b) / p + (d - y) / q,
      v = -(((x - a) * k) / p + ((c - x) * k) / q);
    const length = Math.hypot(u, v);
    if (length < 0.3) return [x, y];
    u /= length;
    v /= length;
    return [x + (side * by * u) / k, y + side * by * v];
  });
}

const groupSpans = built.groups.flatMap((g) =>
  g.spans.map((s) => ({ start: s.from, end: s.to })),
);
const part = partYears(process.argv);
const kept = keepBefore(
  JSON.parse(readFileSync("src/data/coast-detours.json", "utf8")),
  (part ? [part] : FIT_PERIODS).flatMap(([a, b]) =>
    displayStates(a, b, groupSpans),
  ),
  fromYear(process.argv),
);
const paths: Detour[] = [...kept.paths];
const pathIds = new Map(paths.map((d, i) => [JSON.stringify(d), i]));
const skipped = new Map<string, unknown>();
// Every safe path of one gap, the roomiest first.
type Made = { options: Detour[]; id: string } | undefined;
const made = new Map<string, Made>();

function build(gap: Polygon, fills: Fill[], year: number): Made {
  const box = bounds([gap]);
  const note = (why: string) => {
    const key = why + box.map((v) => v.toFixed(2)).join();
    if (!skipped.has(key))
      skipped.set(key, { why, year, km2: Math.round(area([gap])), box });
    return undefined;
  };
  const close = fills.filter((f) =>
    overlaps([box[0] - 1e-4, box[1] - 1e-4, box[2] + 1e-4, box[3] + 1e-4], f.b),
  );
  const outline = gap[0];
  if (gap.length > 1 && gap.slice(1).some((h) => area([[h]]) > 0.5))
    return note("hole");
  const mid = middles(outline);
  const lengths = outline
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - outline[i][0], p[1] - outline[i][1]));
  const contacts = close.flatMap((f) => {
    const on = mid.map((p) => f.poly.some((r) => locate(r, p) >= 0));
    const length = lengths.reduce((sum, v, i) => sum + (on[i] ? v : 0), 0);
    return length > 1e-5 ? [{ f, on, length }] : [];
  });
  if (!contacts.length) return note("no contact");
  const ids = new Set(contacts.map((c) => c.f.id));
  if (ids.size > 1) return note("several countries");
  contacts.sort((a, b) => b.length - a.length);
  const why: string[] = [];
  for (const { f } of contacts) {
    const result = extend(gap, f, fills, why);
    if (result) return result;
  }
  return note(why.at(-1) ?? "no arc");
}
function extend(gap: Polygon, f: Fill, fills: Fill[], why: string[]): Made {
  let outline = gap[0];
  const fail = (reason: string) => void why.push(reason);
  const ring = f.poly[0];
  let on = middles(outline).map((p) => locate(ring, p) >= 0);
  if (on.every(Boolean)) return fail("enclosed");
  if (!on.some(Boolean)) return fail("only a hole");
  const forward = ccw(ring);
  if (ccw(outline) !== forward) {
    outline = [...outline].reverse();
    on = [...on].reverse();
  }
  const n = on.length;
  const arcs: Pair[][] = [];
  for (let i = 0; i < n; i++) {
    if (on[i] || !on[(i + n - 1) % n]) continue;
    const arc = [outline[i]];
    for (let j = i; !on[j % n]; j++) arc.push(outline[(j % n) + 1]);
    arcs.push(arc);
  }
  const target = area([gap]),
    before = area([[ring]]);
  const options: Detour[] = [];
  for (const arc of arcs)
    for (const [tolerance, by, digits] of [
      [0.004, 0.01, 4],
      [0.002, 0.004, 4],
      [0.0005, 0.0005, 5],
      [0, 0, 6],
    ]) {
      const raw = simplify(arc, tolerance);
      const inner = by ? outward(raw, forward ? 1 : -1, by) : raw.slice(1, -1);
      const d: Detour = {
        from: arc[0].map((v) => round(v, 7)),
        to: arc.at(-1)!.map((v) => round(v, 7)),
        path: inner.map((p) => p.map((v) => round(v, digits))),
      };
      const next = detour(ring, d) as Pair[] | undefined;
      if (!next) {
        fail("ends");
        continue;
      }
      const gain = area([[next]]) - before;
      // The other arcs of the same gap give a tiny or a huge change.
      if (gain < target * 0.9 || gain > target * 20 + 3000) {
        fail("size");
        continue;
      }
      if (firstCrossing(next)) {
        fail("crossing");
        continue;
      }
      const patch = section(ring, d);
      if (!patch) continue;
      const b = bounds([[patch]]);
      const foreign = fills.some(
        (o) => o !== f && overlaps(b, o.b) && common(patch, o.poly) > 0.02,
      );
      if (foreign) {
        fail("foreign");
        continue;
      }
      const ground = pieces.reduce(
        (sum, p, i) =>
          overlaps(b, landBoxes[i])
            ? sum + p.mask.reduce((v, poly) => v + common(patch, poly), 0)
            : sum,
        0,
      );
      const extra = ground - target;
      if (Math.abs(extra) > 2 + target * 0.02) {
        // A spit can close off a lagoon with more bare ground in it. That
        // ground lies inside the same shore and nobody paints it (see above).
        if (extra < 0 || extra > target * 1.5) {
          fail("ground");
          continue;
        }
      }
      options.push(d);
    }
  return options.length ? { options, id: f.id } : undefined;
}
const middles = (outline: Pair[]) =>
  outline
    .slice(1)
    .map((p, i): Pair => [
      (p[0] + outline[i][0]) / 2,
      (p[1] + outline[i][1]) / 2,
    ]);
// The ground between the old shore and the detour, as one ring.
function section(ring: Pair[], { from, to, path }: Detour) {
  const a = locate(ring, from),
    b = locate(ring, to);
  if (a < 0 || b < 0) return;
  const n = ring.length - 1;
  const out = [from as Pair];
  const stop = b > a ? b : b + n;
  for (let i = Math.floor(a) + 1; i < stop; i++) out.push(ring[i % n]);
  out.push(to as Pair, ...([...path].reverse() as Pair[]), from as Pair);
  return out;
}

const tiles = new Map<
  string,
  { gaps: { poly: Polygon; edge: boolean; thick: number }[] }
>();
type Strip = { poly: Polygon; thick: number };
const joined = new Map<string, Strip[]>();
const onTile = (poly: Polygon) =>
  poly[0].some(
    ([x, y], i) =>
      i &&
      ((x === poly[0][i - 1][0] && x % 4 === 0) ||
        (y === poly[0][i - 1][1] && y % 4 === 0)),
  );
const states: CoastDetours["states"] = [...kept.states];
for (const e of kept.todo) {
  const shown = draw(e, "islands");
  const fills = fillsOf(shown).filter((f) => f.poly[0].length > 3);
  const single: Strip[] = [];
  const split = new Map<string, Strip[]>();
  for (const piece of pieces) {
    if (isHeld(piece.id, e.start)) continue;
    const { near, key } = nearby(piece, fills);
    if (!near.length) continue;
    let found = tiles.get(key);
    if (!found) {
      await pace();
      const gaps = bare(piece, near)
        .filter((poly) => area([poly]) >= 0.5)
        .map((poly) => ({
          poly,
          edge: !piece.whole && onTile(poly),
          thick: thickness(poly, 40),
        }))
        .filter((g) => g.thick < 40 && (g.edge || g.thick >= NARROW));
      // A wholly bare island needs evidence and belongs to a group.
      tiles.set(
        key,
        (found = {
          gaps: gaps.filter(
            (g) => !piece.whole || area([g.poly]) < piece.km2 * 0.999,
          ),
        }),
      );
    }
    for (const g of found.gaps)
      if (g.edge) {
        const id = piece.id.split("/")[0];
        split.set(id, [...(split.get(id) ?? []), g]);
      } else single.push(g);
  }
  // Join strips that a tile line cut in two.
  for (const all of split.values()) {
    // Leave out wide ground, or one broad corner would reject a whole coast.
    const list = all.filter((g) => g.thick < WIDE);
    if (!list.length) continue;
    const key = sha(list.map((g) => g.poly));
    let found = joined.get(key);
    if (!found) {
      await pace();
      const [first, ...rest] = list.map((g) => g.poly);
      // Measure the parts. A joined strip can run along a whole continent.
      found = clip.union(first, ...rest).map((poly) => ({
        poly,
        thick: Math.max(
          ...list
            .filter(
              (g) =>
                overlaps(bounds([poly]), bounds([g.poly])) &&
                intersect([poly], [g.poly]).length,
            )
            .map((g) => g.thick),
        ),
      }));
      joined.set(key, found);
    }
    single.push(...found);
  }
  const wanted: Record<string, { options: Detour[]; gap: Polygon }[]> = {};
  for (const { poly: gap, thick } of single) {
    const box = bounds([gap]);
    const near = fills.filter((f) =>
      overlaps(
        [box[0] - 0.05, box[1] - 0.05, box[2] + 0.05, box[3] + 0.05],
        f.b,
      ),
    );
    const key = sha([gap, near.map((f) => f.key)]);
    if (!made.has(key)) {
      await pace();
      if (thick < NARROW) made.set(key, undefined);
      else if (thick >= WIDE) {
        made.set(key, undefined);
        skipped.set("wide" + box.map((v) => v.toFixed(2)).join(), {
          why: "wide",
          year: e.start,
          km2: Math.round(area([gap])),
          box,
          near: [...new Set(near.map((f) => f.id))],
        });
      } else made.set(key, build(gap, near, e.start));
    }
    const result = made.get(key);
    if (result)
      (wanted[result.id] ??= []).push({ options: result.options, gap });
  }
  // Two detours can be sound alone and still cross each other across a narrow
  // channel. Then take a tighter path.
  const rows: Record<string, number[]> = {};
  for (const [id, list] of Object.entries(wanted)) {
    const start = fills.filter((f) => f.id === id).map((f) => f.poly[0]);
    let rings = [...start];
    const place = (d: Detour) => {
      for (const [i, ring] of rings.entries()) {
        const next = detour(ring, d) as Pair[] | undefined;
        if (!next) continue;
        if (firstCrossing(next)) return false;
        rings[i] = next;
        return true;
      }
      return false;
    };
    // Place the gaps that found no room first, and try again.
    const chosen = new Map<(typeof list)[number], Detour>();
    let turn = list;
    for (let tries = 0; tries < 4; tries++) {
      rings = [...start];
      chosen.clear();
      for (const item of turn) {
        const d = item.options.find(place);
        if (d) chosen.set(item, d);
      }
      const left = turn.filter((v) => !chosen.has(v));
      if (!left.length) break;
      turn = [...left, ...turn.filter((v) => chosen.has(v))];
    }
    for (const item of list) {
      const { gap } = item;
      const d = chosen.get(item);
      if (!d) {
        const box = bounds([gap]);
        skipped.set("crowded" + box.map((v) => v.toFixed(2)).join(), {
          why: "crowded",
          year: e.start,
          km2: Math.round(area([gap])),
          box,
        });
        continue;
      }
      const key = JSON.stringify(d);
      let index = pathIds.get(key);
      if (index === undefined) {
        index = paths.length;
        paths.push(d);
        pathIds.set(key, index);
      }
      (rows[id] ??= []).push(index);
    }
  }
  // The patch builder joins equal states across the cut.
  const last = states.length > kept.states.length ? states.at(-1) : undefined;
  if (
    last &&
    last.to === e.start - 1 &&
    last.theory === e.theory &&
    JSON.stringify(last.rows) === JSON.stringify(rows)
  )
    last.to = e.end;
  else
    states.push({
      from: e.start,
      to: e.end,
      ...(e.theory && { theory: e.theory }),
      rows,
    });
  const count = Object.values(rows).flat().length;
  console.log(e.start, count, paths.length, skipped.size);
}
// Drop paths that no state kept.
const order = [
  ...new Set(states.flatMap((s) => Object.values(s.rows).flat())),
].sort((a, b) => a - b);
const place = new Map(order.map((v, i) => [v, i]));
for (const s of states)
  for (const id of Object.keys(s.rows))
    s.rows[id] = s.rows[id].map((v) => place.get(v)!);
mkdirSync("coverage/boundaries", { recursive: true });
writeFileSync(
  part ? partFile("detours", ...part) : "src/data/coast-detours.json",
  JSON.stringify({
    coast: built.coast,
    paths: order.map((i) => paths[i]),
    states,
    ...(kept.patches.length && { patches: kept.patches }),
  }) + "\n",
);
writeFileSync(
  `coverage/boundaries/detours-skipped${part ? "-" + part.join("-") : ""}.json`,
  JSON.stringify([...skipped.values()], null, 1),
);
console.log(order.length + " detours");
