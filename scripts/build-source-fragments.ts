// Pin the stray pieces named in data-src/source-fragments.json. A recipe either
// names its pieces by a point inside each (at), or sweeps up every small one.
// Usage: node scripts/build-source-fragments.ts
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import clip, {
  type MultiPolygon,
  type Polygon,
  type Ring,
} from "polygon-clipping";
import { toPolities, type PolityFeature } from "../src/data/loader.ts";
import {
  applyFragments,
  borders,
  fragmentKey,
  setFragments,
  type FragmentEntry,
  type FragmentRule,
} from "../src/data/source-fragments.ts";
import { detailedLand } from "./build-land.ts";
import { epochs } from "./remaining/fingerprint.ts";
import { area, bounds, intersect } from "./remaining/measure.ts";

const recipes = JSON.parse(
  readFileSync("data-src/source-fragments.json", "utf8"),
);
const load = (file: string): PolityFeature[] =>
  toPolities(JSON.parse(readFileSync("public/data/base/" + file, "utf8")));
const parts = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
function inside(r: Ring, x: number, y: number) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = r[i],
      [d, e] = r[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
}
type Piece = { id: string; poly: Polygon; box: number[] };
const index = (rows: PolityFeature[]): Piece[] =>
  rows.flatMap((f) =>
    parts(f).map((poly) => ({
      id: f.properties.id,
      poly,
      box: bounds([poly]),
    })),
  );
const at = (list: Piece[], x: number, y: number) =>
  list.filter(
    ({ poly: [ring, ...holes], box: [w, s, e, n] }) =>
      x >= w &&
      x <= e &&
      y >= s &&
      y <= n &&
      inside(ring, x, y) &&
      !holes.some((h) => inside(h, x, y)),
  );

// Who lies about 1.5 km outside the outline, and along how much of it.
function around(piece: Piece, list: Piece[]) {
  const ring = piece.poly[0],
    share = new Map<Piece, number>();
  let total = 0;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [c, d] = ring[i],
      k = Math.cos((b * Math.PI) / 180);
    const dx = (c - a) * k,
      dy = d - b,
      length = Math.hypot(dx, dy);
    if (length < 1e-6) continue;
    const steps = Math.max(1, Math.round(length / 0.02));
    for (let s = 0; s < steps; s++)
      for (const side of [1, -1]) {
        const t = (s + 0.5) / steps;
        const x = a + (c - a) * t - (side * dy * 0.015) / length / k,
          y = b + (d - b) * t + (side * dx * 0.015) / length;
        if (inside(ring, x, y)) continue;
        total += length / steps;
        for (const p of at(list, x, y))
          share.set(p, (share.get(p) ?? 0) + length / steps);
      }
  }
  return new Map([...share].map(([p, v]) => [p, v / total]));
}

type Named = {
  id: string;
  owners: string[];
  start: number;
  end: number;
  at: [number, number][];
  to: string[] | "around" | null;
  // The source can leave the land around blank as well.
  or_blank?: true;
  polity?: { id: string; year: number };
  land?: true;
  island?: [number, number];
};
async function named(r: Named): Promise<Partial<FragmentRule>> {
  const all = epochs();
  const rows: Record<string, FragmentEntry[]> = {};
  const rule: Partial<FragmentRule> = { rows };
  if (r.polity) {
    const { id, year } = r.polity;
    const before = load(
      all.find((e) => e.start <= year && e.end >= year)!.file,
    ).find((f) => f.properties.id === id);
    assert(before, `${r.id}: no ${id} in ${year}`);
    rule.polity = {
      ...before.properties,
      from: r.start,
      to: r.end,
      polityTo: r.end,
    };
    delete rule.polity.group;
    if (r.land)
      rule.land = { start: r.start, end: r.end, geometry: parts(before) };
  }
  if (r.island) {
    const [x, y] = r.island;
    const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
      g.type === "Polygon" ? [g.coordinates] : g.coordinates,
    ) as MultiPolygon;
    const found = land.filter(([ring]) => inside(ring, x, y));
    assert(found.length === 1, `${r.id}: no island`);
    const [ring] = found[0];
    const turn = ring
      .slice(1)
      .reduce((sum, [a, b], i) => sum + ring[i][0] * b - a * ring[i][1], 0);
    // Same winding as the source.
    rule.island = turn < 0 ? ring : ring.slice().reverse();
  }
  const seen = new Set<string>();
  type Span = {
    n: number;
    key: string;
    to: string | null;
    start: number;
    end: number;
    row: PolityFeature["properties"];
  };
  const found = new Map<number, Span[]>();
  for (const e of all.filter((e) => e.end >= r.start && e.start <= r.end)) {
    const state = load(e.file),
      list = index(state);
    for (const f of state.filter((f) => r.owners.includes(f.properties.id))) {
      for (const [n, poly] of parts(f).entries()) {
        if (!r.at.some(([x, y]) => inside(poly[0], x, y))) continue;
        assert(area([poly]) < 1e4, `${r.id}: large piece in ${e.start}`);
        let to: string | undefined;
        if (r.to === "around") {
          const near = new Map<string, number>();
          for (const [p, v] of around(
            { id: f.properties.id, poly, box: bounds([poly]) },
            list,
          ))
            if (!r.owners.includes(p.id))
              near.set(p.id, (near.get(p.id) ?? 0) + v);
          to = [...near].sort((a, b) => b[1] - a[1])[0]?.[0];
          console.log(" ", e.start, Object.fromEntries(near));
        } else
          to = r.to?.find(
            (id) =>
              id === r.polity?.id || state.some((f) => f.properties.id === id),
          );
        // A country may change its name or its row while keeping the place.
        assert(
          to || r.or_blank,
          `${r.id}: nobody takes the piece in ${e.start}`,
        );
        const key = fragmentKey(poly[0]);
        const spans = found.get(f.properties.row!) ?? [];
        found.set(f.properties.row!, spans);
        const start = Math.max(e.start, r.start),
          end = Math.min(e.end, r.end);
        const last = spans.filter((s) => s.n === n).at(-1);
        if (last && last.key === key && last.to === (to ?? null))
          last.end = end;
        else
          spans.push({ n, key, to: to ?? null, start, end, row: f.properties });
        seen.add(to ?? "blank");
      }
    }
  }
  // Give a date only where the source row goes on beyond it.
  for (const [row, spans] of found)
    rows[row] = spans.map(
      ({ n, key, to, start, end, row: { from, to: until } }) => {
        const a = start > from ? start : null,
          b = end < until ? end : null;
        return a === null && b === null ? [n, key, to] : [n, key, to, a, b];
      },
    );
  console.log(r.id, Object.keys(rows).length, "rows to", [...seen].join());
  assert(rule.land || Object.keys(rows).length, `${r.id}: no piece`);
  return rule;
}

type Fill = NonNullable<FragmentRule["fills"]>[number];
type Blank = {
  // The middle of its extent, which can lie outside a crooked blank.
  at: [number, number];
  start?: number;
  end?: number;
};
type Blanks = {
  id: string;
  max_km2: number;
  blanks?: Blank[];
  // Every closed blank within, divided as in the year given.
  region?: { box: number[]; start: number; end: number; like: number };
};

// Blanks that the source outlines close within the frame.
function closed(list: Piece[], [w, s, e, n]: number[]): Ring[] {
  const near = list
    .filter(({ box: b }) => b[0] < e && b[2] > w && b[1] < n && b[3] > s)
    .map((p) => p.poly);
  if (!near.length) return [];
  const square: Polygon = [
    [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
      [w, s],
    ],
  ];
  return clip
    .difference(square, ...near)
    .filter((p) => {
      const b = bounds([p]);
      // An island country inside the blank keeps its place.
      return p.length === 1 && b[0] > w && b[1] > s && b[2] < e && b[3] < n;
    })
    .map((p) => p[0]);
}
function blankAt(list: Piece[], [x, y]: [number, number]) {
  const d = 1.5;
  return closed(list, [x - d, y - d, x + d, y + d]).find((ring) => {
    const b = bounds([[ring]]);
    return (
      Math.abs((b[0] + b[2]) / 2 - x) < 0.02 &&
      Math.abs((b[1] + b[3]) / 2 - y) < 0.02
    );
  });
}

// A point within the ring, half way up.
function within(ring: Ring): [number, number] {
  const [, s, , n] = bounds([[ring]]),
    y = (s + n) / 2 + 1e-7;
  const xs: number[] = [];
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [c, d] = ring[i];
    if (b > y !== d > y) xs.push(a + ((c - a) * (y - b)) / (d - b));
  }
  xs.sort((a, b) => a - b);
  return [(xs[0] + xs[1]) / 2, y];
}

const sides = (ring: Ring) =>
  ring.slice(1).map((q, i) => [String(ring[i]), String(q)].sort().join(" "));
// The neighbours along each side of the cell, without the group rows.
function contacts(ring: Ring, state: PolityFeature[]) {
  const wanted = new Set(sides(ring)),
    box = bounds([[ring]]),
    result = new Map<string, Set<string>>();
  for (const f of state) {
    if (f.properties.group) continue;
    for (const poly of parts(f)) {
      const b = bounds([poly]);
      if (b[0] > box[2] || b[2] < box[0] || b[1] > box[3] || b[3] < box[1])
        continue;
      for (const s of poly.flatMap(sides))
        if (wanted.has(s))
          result.set(
            f.properties.id,
            (result.get(f.properties.id) ?? new Set()).add(s),
          );
    }
  }
  return result;
}
const span = (list: Iterable<string>) =>
  [...list].reduce((sum, s) => {
    const [a, b] = s.split(" ").map((p) => p.split(",").map(Number));
    return (
      sum +
      Math.hypot((b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1])
    );
  }, 0);

function blanks(r: Blanks, earlier: FragmentRule[]): Partial<FragmentRule> {
  setFragments(earlier, true);
  const all = epochs(),
    listed = r.blanks ?? [];
  const states = all.map((e) => ({
    ...e,
    state: null as PolityFeature[] | null,
  }));
  const open = (i: number) => {
    const s = states[i];
    if (!s) return [];
    for (const [j, t] of states.entries())
      if (Math.abs(j - i) > 1) t.state = null;
    // The rules before this one have already moved their pieces.
    return (s.state ??= applyFragments(load(s.file), s.start));
  };
  const holders = (i: number, [x, y]: [number, number]) =>
    new Set(
      at(index(open(i).filter((f) => !f.properties.group)), x, y).map(
        (p) => p.id,
      ),
    );
  // Per blank: the owner so far and the sides that it holds.
  const last = listed.map(
    () => null as { to: string; held: Set<string>; end: number } | null,
  );
  const fills: Fill[] = [];
  const add = (to: string, ring: Ring, start: number, end: number) => {
    const same = fills.find(
      (f) =>
        f.to === to && f.end === start - 1 && String(f.ring) === String(ring),
    );
    if (fills.some((f) => f.end >= start && String(f.ring) === String(ring)))
      return;
    if (same) same.end = end;
    else fills.push({ to, start, end, ring });
  };
  const count = { before: 0, border: 0, followed: 0, open: 0 };
  if (r.region) {
    const { box, like, ...years } = r.region;
    const there = load(
      all.find((t) => t.start <= like && t.end >= like)!.file,
    ).filter((f) => !f.properties.group);
    for (const [i, e] of all.entries()) {
      if (e.end < years.start || e.start > years.end) continue;
      const start = Math.max(e.start, years.start),
        end = Math.min(e.end, years.end),
        given = new Map<string, number>();
      for (const ring of closed(index(open(i)), box)) {
        const size = area([[ring]]);
        if (size < 1 || size > r.max_km2) continue;
        const near = new Set(
          open(i)
            .filter((f) => parts(f).some((p) => borders(p, ring)))
            .map((f) => f.properties.id),
        );
        const shares = there
          .map((f) => ({
            id: f.properties.id,
            cut: intersect([[ring]], parts(f)),
          }))
          .filter(
            ({ id, cut }) =>
              near.has(id) && area(cut) >= Math.min(20, size / 2),
          )
          .sort((p, q) => area(q.cut) - area(p.cut));
        if (!shares.length) {
          console.log("  left blank", e.start, within(ring).join(), size);
          continue;
        }
        const [main, ...others] = shares;
        main.cut = others.length
          ? clip.difference([[ring]], ...others.map((o) => o.cut))
          : [[ring]];
        for (const { id, cut } of shares)
          for (const part of cut) {
            const km2 = area([part]);
            if (km2 < 0.5) continue;
            add(id, part[0], start, end);
            given.set(id, (given.get(id) ?? 0) + Math.round(km2));
          }
      }
      console.log(" ", e.start, Object.fromEntries(given));
    }
  }
  for (const [i, e] of all.entries()) {
    const due = listed
      .map((b, n) => ({ b, n }))
      .filter(
        ({ b }) =>
          (b.start ?? -Infinity) <= e.end && (b.end ?? Infinity) >= e.start,
      );
    if (!due.length) continue;
    const list = index(open(i));
    for (const { b, n } of due) {
      const ring = blankAt(list, b.at);
      if (!ring || area([[ring]]) > r.max_km2) {
        count.open++;
        continue;
      }
      const start = Math.max(e.start, b.start ?? -Infinity),
        end = Math.min(e.end, b.end ?? Infinity);
      const near = contacts(ring, open(i));
      if (!near.size) {
        count.open++;
        continue;
      }
      let to: string | undefined;
      const run = last[n]?.end === e.start - 1 ? last[n] : null;
      const longest = (of: (s: Set<string>) => number) =>
        [...near].sort(
          (p, q) => of(q[1]) - of(p[1]) || (p[0] < q[0] ? -1 : 1),
        )[0][0];
      if (run) {
        // Follow the same side when a country changes its name.
        count.followed++;
        to = near.has(run.to)
          ? run.to
          : longest((s) => span([...s].filter((v) => run.held.has(v))));
      } else {
        const point = within(ring);
        const before = holders(i - 1, point);
        let j = i + 1;
        while (j < all.length && !holders(j, point).size && j < i + 12) j++;
        const after = j < all.length ? holders(j, point) : new Set<string>();
        const past = [...near.keys()].filter((id) => before.has(id)),
          later = [...near.keys()].filter((id) => after.has(id));
        const either = new Set([...past, ...later]);
        if (either.size === 1) {
          [to] = either;
          count.before++;
        } else {
          to = longest(span);
          count.border++;
        }
      }
      last[n] = { to: to!, held: near.get(to!)!, end: e.end };
      add(to!, ring, start, end);
    }
  }
  console.log(r.id, fills.length, "cells", JSON.stringify(count));
  assert(fills.length, `${r.id}: no blank`);
  return { rows: {}, fills };
}

// The same land in years when the source leaves it out.
function borrowed(r: {
  id: string;
  from_year: number;
  piece: [number, number];
  to: string[];
  start: number;
  end: number;
}): Partial<FragmentRule> {
  const all = epochs();
  const find = (y: number) => all.find((e) => e.start <= y && e.end >= y)!;
  const [piece] = at(index(load(find(r.from_year).file)), ...r.piece);
  assert(piece && piece.poly.length === 1, `${r.id}: no piece`);
  const list = index(load(find(r.start).file));
  assert(!at(list, ...r.piece).length, `${r.id}: not blank`);
  const left = clip
    .difference(piece.poly, ...list.map((p) => p.poly))
    .filter((p) => area([p]) > 5);
  console.log(r.id, area([piece.poly]), left.map((p) => area([p])).join());
  assert(left.length === 1 && left[0].length === 1, `${r.id}: divided`);
  return {
    rows: {},
    fills: [
      {
        to: r.to[0],
        start: r.start,
        end: r.end,
        ring: left[0][0],
        apart: true,
      },
    ],
  };
}

const out: FragmentRule[] = [];
for (const r of recipes) {
  if (r.blanks || r.region || r.piece) {
    out.push({
      id: r.id,
      owners: [],
      reviewed: r.reviewed,
      note_ko: r.note_ko,
      sources: r.sources,
      ...(r.piece ? borrowed(r) : blanks(r, out)),
    } as FragmentRule);
    continue;
  }
  if (r.at) {
    out.push({
      id: r.id,
      owners: r.owners,
      reviewed: r.reviewed,
      note_ko: r.note_ko,
      sources: r.sources,
      ...(await named(r)),
    } as FragmentRule);
    continue;
  }
  const [owner] = r.owners;
  const all = epochs();
  const previous = load(all.find((e) => e.end === r.start - 1)!.file);
  const land = previous.filter((f) => f.properties.id === r.before);
  assert(land.length, "no earlier territory");
  const rows: Record<string, [number, string, string | null][]> = {};
  const strays: Polygon[] = [];
  for (const e of all.filter((e) => e.start >= r.start && e.end <= r.end)) {
    const state = load(e.file),
      list = index(state);
    for (const f of state.filter((f) => f.properties.id === owner)) {
      const entries: [number, string, string | null][] = [];
      let km2 = 0;
      const kept: string[] = [];
      for (const [n, poly] of parts(f).entries()) {
        const size = area([poly]);
        if (size > r.max_km2) continue;
        const [w, s, east, north] = bounds([poly]);
        const named = r.keep.some(
          ({
            box: b,
            start = r.start,
            end = r.end,
          }: {
            box: number[];
            start?: number;
            end?: number;
          }) =>
            e.start >= start &&
            e.end <= end &&
            w < b[2] &&
            east > b[0] &&
            s < b[3] &&
            north > b[1],
        );
        // Islands and pieces of the country itself before the period.
        if (
          named ||
          land.some((l) => area(intersect([poly], parts(l))) > size / 10)
        ) {
          kept.push(fragmentKey(poly[0]));
          continue;
        }
        const piece = { id: owner, poly, box: bounds([poly]) };
        const near = around(piece, list);
        if (e.end <= r.prewar_end) strays.push(poly);
        // Once the war widens the territory, keep what adjoins it or is new.
        else if (
          [...near.keys()].some(
            (p) => p.id === owner && area([p.poly]) > r.max_km2,
          ) ||
          area(
            intersect(
              [poly],
              strays.map((p) => p),
            ),
          ) <
            size / 2
        ) {
          kept.push(fragmentKey(poly[0]));
          continue;
        }
        const owners = new Map<string, number>();
        for (const [p, v] of near)
          if (p.id !== owner) owners.set(p.id, (owners.get(p.id) ?? 0) + v);
        const only = owners.size === 1 ? [...owners][0] : undefined;
        const to = only && only[1] >= 0.1 ? only[0] : null;
        entries.push([n, fragmentKey(poly[0]), to]);
        km2 += size;
      }
      rows[f.properties.row!] = entries;
      const given = new Map<string, number>();
      for (const [, , to] of entries)
        given.set(to ?? "blank", (given.get(to ?? "blank") ?? 0) + 1);
      console.log(
        e.start,
        entries.length,
        Math.round(km2),
        "kept",
        kept.length,
        Object.fromEntries(given),
      );
      if (e.end <= r.prewar_end) console.log("  kept", kept.join(" | "));
    }
  }
  out.push({
    id: r.id,
    owners: r.owners,
    reviewed: r.reviewed,
    note_ko: r.note_ko,
    sources: r.sources,
    rows,
  });
}
writeFileSync("src/data/source-fragments.json", JSON.stringify(out) + "\n");
