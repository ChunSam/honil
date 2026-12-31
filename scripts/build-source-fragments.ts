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
  fragmentVersions,
  setFragments,
  type FragmentEntry,
  type FragmentRule,
  type ZonePiece,
} from "../src/data/source-fragments.ts";
import type { SmallZone } from "../src/data/small-zones.ts";
import { detailedLand } from "./build-land.ts";
import { fetchSource } from "./fetch-source.ts";
import { freeYears } from "./free-years.ts";
import { epochs } from "./remaining/fingerprint.ts";
import { area, bounds, intersect } from "./remaining/measure.ts";

const recipes = JSON.parse(
  readFileSync("data-src/source-fragments.json", "utf8"),
);
const source = (file: string): PolityFeature[] =>
  toPolities(JSON.parse(readFileSync("public/data/base/" + file, "utf8")));
// The browser restores these countries before it runs any other rule.
const restored: FragmentRule[] = [];
const load = (file: string): PolityFeature[] => {
  const rows = source(file),
    { start } = epochs().find((e) => e.file === file)!;
  return rows.flatMap((f) => {
    const w = restored
      .flatMap((r) => r.whole!)
      .find(
        (w) =>
          w.start <= start && w.end >= start && w.ids.includes(f.properties.id),
      );
    if (!w) return [f];
    const { ids } = w;
    if (rows.find((g) => ids.includes(g.properties.id)) !== f) return [];
    return [
      {
        ...f,
        properties: { ...w.polity, from: w.start, to: w.end },
        geometry: { type: "MultiPolygon", coordinates: w.geometry },
      } as PolityFeature,
    ];
  });
};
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
  // Raises the limit that keeps whole provinces from moving by mistake.
  max_km2?: number;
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
        assert(
          area([poly]) < (r.max_km2 ?? 1e4),
          `${r.id}: large piece in ${e.start}`,
        );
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
  // The countries on the right side of a border known from other sources. The
  // first one beside the blank gets it. Without this, see blanks below.
  to?: string[];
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
  // A cell that an earlier list filled for some years only is still a blank to
  // this one, which leaves out those years.
  const lists = new Set(
    r.blanks
      ? recipes.filter((q: Blanks) => q.blanks).map((q: Blanks) => q.id)
      : [],
  );
  const filled = earlier.filter((e) => lists.has(e.id));
  setFragments(
    earlier.filter((e) => !lists.has(e.id)),
    true,
  );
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
  const count = { known: 0, before: 0, border: 0, followed: 0, open: 0 };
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
      if (b.to) {
        const to = b.to.find((id) => near.has(id));
        assert(to, `${r.id}: nobody takes ${b.at} in ${e.start}`);
        add(to, ring, start, end);
        count.known++;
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
      const taken = filled
        .flatMap((q) => q.fills!)
        .filter((f) => String(f.ring) === String(ring))
        .map((f): [number, number] => [f.start, f.end]);
      for (const [a, z] of freeYears(start, end, taken)) add(to!, ring, a, z);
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

type Whole = {
  id: string;
  owners: string[];
  start: number;
  end: number;
  // The last outline before the source divides or drops the country.
  like: { id: string; year: number };
  // The country that the land is shown as, with a year in which it is drawn.
  as: { id: string; year: number };
};

// The earlier outline and whatever the source still draws, without the land of
// the other countries in each period.
function whole(r: Whole): Partial<FragmentRule> {
  const all = epochs();
  const row = (id: string, year: number) => {
    const f = source(
      all.find((e) => e.start <= year && e.end >= year)!.file,
    ).find((f) => f.properties.id === id);
    assert(f, `${r.id}: no ${id} in ${year}`);
    return f;
  };
  const home = bounds(parts(row(r.like.id, r.like.year)));
  // A small zone is shown as a marker, and its pieces go to the country around
  // it. The source drops some of them later, so fill their holes here.
  const inZone = source(
    all.find((e) => e.start <= r.like.year && e.end >= r.like.year)!.file,
  ).flatMap((f) =>
    parts(f).filter((poly) => {
      const b = bounds([poly]);
      return zones.some(
        (z) =>
          r.like.year >= (z.start ?? r.like.year) &&
          r.like.year <= (z.end ?? r.like.year) &&
          !z.blank &&
          !z.keep?.includes(f.properties.id) &&
          b[0] > z.box[0] &&
          b[1] > z.box[1] &&
          b[2] < z.box[2] &&
          b[3] < z.box[3] &&
          area([poly]) <= z.max_km2 &&
          b[0] > home[0] &&
          b[1] > home[1] &&
          b[2] < home[2] &&
          b[3] < home[3],
      );
    }),
  );
  const like = clip.union(
      parts(row(r.like.id, r.like.year)),
      ...inZone.map((p) => [p] as MultiPolygon),
    ),
    polity = { ...row(r.as.id, r.as.year).properties };
  delete polity.group;
  const spans = all
    .filter((e) => e.end >= r.start && e.start <= r.end)
    .map((e) => {
      assert(e.start >= r.start && e.end <= r.end, `${r.id}: ${e.start}`);
      const state = source(e.file).filter((f) => !f.properties.group);
      const own = state.filter((f) => r.owners.includes(f.properties.id));
      assert(own.length, `${r.id}: no row in ${e.start}`);
      const joined = clip.union(like, ...own.map(parts));
      const b = bounds(joined);
      const others = state
        .filter((f) => !own.includes(f))
        .flatMap(parts)
        .filter((p) => {
          const c = bounds([p]);
          return c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1];
        });
      const geometry = clip
        .difference(joined, ...others)
        // Slivers where two outlines of one border differ.
        .filter((p) => area([p]) > 20)
        // Same winding as the source.
        .map((p) => p.map((ring) => ring.slice().reverse()));
      console.log(
        r.id,
        e.start,
        e.end,
        Math.round(area(own.flatMap(parts))),
        "to",
        Math.round(area(geometry)),
        "km2 in",
        geometry.length,
      );
      return { ids: r.owners, start: e.start, end: e.end, polity, geometry };
    });
  return { rows: {}, whole: spans };
}

type Zone = SmallZone & {
  box: number[];
  max_km2: number;
  start?: number;
  end?: number;
  // Who keeps a speck of land at the place, because it has no other land.
  seat?: string[];
  // Nothing shows who held the land around, so leave it uncoloured.
  blank?: true;
  // Countries whose pieces in the box are not part of the zone.
  keep?: string[];
};
const zones: Zone[] = JSON.parse(
  readFileSync("data-src/small-zones.json", "utf8"),
);

// A speck of about 1 km on the land nearest to the place.
async function speck(z: Zone): Promise<Ring> {
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  ) as MultiPolygon;
  const k = Math.cos((z.lat * Math.PI) / 180);
  for (let far = 0; far < 0.08; far += 0.005)
    for (let a = 0; a < 16; a++) {
      const x = z.lng + (far * Math.cos((a * Math.PI) / 8)) / k,
        y = z.lat + far * Math.sin((a * Math.PI) / 8);
      const ring = [...Array(9).keys()].map((i): [number, number] => {
        const t = (-(i % 8) * Math.PI) / 4;
        return [
          Math.round((x + (0.009 * Math.cos(t)) / k) * 1e6) / 1e6,
          Math.round((y + 0.009 * Math.sin(t)) * 1e6) / 1e6,
        ];
      });
      const [w, s, e, n] = bounds([[ring]]);
      const near = land.filter((p) => {
        const b = bounds([p]);
        return b[0] < e && b[2] > w && b[1] < n && b[3] > s;
      });
      if (
        near.length &&
        area(intersect([[ring]], near)) > area([[ring]]) * 0.999
      )
        return ring;
    }
  throw Error(z.id + ": no land");
}

// Runs on the states that the rules before have corrected. All zones share a
// state, so that no zone is given to the one beside it.
async function zoned(earlier: FragmentRule[]) {
  setFragments(earlier, true);
  const built = new Map(
    zones.map((z) => [
      z.id,
      { pieces: [] as ZonePiece[], holders: [] as SmallZone["holders"] },
    ]),
  );
  for (const e of epochs()) {
    // Earlier island rules count the pieces of an outline.
    if (e.end < 1500) continue;
    const base = load(e.file);
    // A rule or a zone can begin or end within a period of the source.
    let version = "";
    const spans: { start: number; end: number }[] = [];
    for (let y = Math.max(e.start, 1500); y <= e.end; y++) {
      const next = [
        ...fragmentVersions(y),
        ...zones.map((z) => y >= (z.start ?? y) && y <= (z.end ?? y)),
      ].join();
      if (next === version) spans.at(-1)!.end = y;
      else spans.push({ start: y, end: y });
      version = next;
    }
    for (const { start, end } of spans) {
      const state = applyFragments(base, start);
      const pieces = state.flatMap((f) =>
        parts(f).flatMap((poly) => {
          const b = bounds([poly]);
          const z = zones.find(
            ({ box, ...z }) =>
              start >= (z.start ?? start) &&
              start <= (z.end ?? start) &&
              b[0] > box[0] &&
              b[1] > box[1] &&
              b[2] < box[2] &&
              b[3] < box[3] &&
              !z.keep?.includes(f.properties.id) &&
              area([poly]) <= z.max_km2,
          );
          return z ? [{ z, f, poly, key: fragmentKey(poly[0]) }] : [];
        }),
      );
      if (!pieces.length) continue;
      const taken = new Set(pieces.map((p) => p.poly));
      const rest = index(state.filter((f) => !f.properties.group)).filter(
        (p) => !taken.has(p.poly),
      );
      for (const { z, f, key } of pieces) {
        const { pieces: list, holders } = built.get(z.id)!,
          { id, name, group } = f.properties;
        const near = new Map<string, number>();
        const beside = pieces.filter((p) => p.z === z);
        for (const { poly } of beside)
          for (const [p, v] of around({ id, poly, box: bounds([poly]) }, rest))
            near.set(p.id, (near.get(p.id) ?? 0) + v / beside.length);
        const [best] = [...near].sort((a, b) => b[1] - a[1]);
        const to = !z.blank && best && best[1] >= 0.1 ? best[0] : null;
        const last = list.filter((s) => s.id === id && s.key === key).at(-1);
        // A group and its member can share an id.
        if (!last || last.end < start) {
          if (last && last.to === to && last.end === start - 1) last.end = end;
          else list.push({ id, key, to, start, end });
        }
        const parent = beside.find((p) => p.key === key && p.f.properties.group)
          ?.f.properties;
        // A group without a member here is a holder itself.
        if (group && beside.some((p) => p.key === key && !p.f.properties.group))
          continue;
        const under =
          parent && parent.id !== id
            ? { id: parent.id, name: parent.name.replace(/^\((.*)\)$/, "$1") }
            : undefined;
        const held = holders
          .filter((h) => h.id === id && h.under?.id === under?.id)
          .at(-1);
        if (held && held.to >= start - 1) held.to = end;
        else
          holders.push({
            id,
            name,
            from: start,
            to: end,
            ...(under && { under }),
          });
      }
    }
  }
  const rules: FragmentRule[] = [];
  for (const z of zones) {
    const { pieces, holders } = built.get(z.id)!;
    assert(pieces.length, z.id + ": no piece");
    holders.sort((a, b) => a.from - b.from);
    console.log(
      z.id,
      pieces.length,
      "pieces to",
      [...new Set(pieces.map((s) => s.to))].join(),
    );
    for (const h of holders)
      console.log("  ", h.from, h.to, h.name, h.under?.name ?? "");
    rules.push({
      id: z.id,
      owners: [],
      reviewed: z.reviewed,
      rows: {},
      zone: {
        pieces,
        ...(z.seat && { seat: await speck(z), seats: z.seat }),
      },
    });
    const { id, ko, lat, lng, wikidata, area_km2, reviewed } = z;
    towns.push({
      id,
      ko,
      lat,
      lng,
      wikidata,
      ...(area_km2 && { area_km2 }),
      reviewed,
      note_ko: z.note_ko,
      sources: z.sources,
      holders,
    });
  }
  return rules;
}

type Split = {
  id: string;
  reviewed: boolean;
  // A point on the island, and a box that holds the cells drawn for it.
  at: [number, number];
  box: number[];
  // Whoever holds this point holds the north when the source leaves it out.
  capital: [number, number];
  sides: { north: string; south: string };
  years: [number, number][];
  note_ko: string;
  sources: { title: string; url: string }[];
};
const splits: Split[] = JSON.parse(
  readFileSync("data-src/island-splits.json", "utf8"),
);

// Replace the cells of two countries on one island with its real halves.
async function divided(r: Split, earlier: FragmentRule[]) {
  const commit = "ca96624a56bd078437bca8184e78163e5039ad19",
    filename = "ne_10m_admin_0_countries.geojson";
  const path = await fetchSource({
    commit,
    filename,
    directory: "data-raw/naturalearth/countries",
    url: `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${commit}/geojson/${filename}`,
    sha256: "239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255",
  });
  const countries: PolityFeature[] = JSON.parse(
    readFileSync(path, "utf8"),
  ).features;
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  ) as MultiPolygon;
  const island = land.find((p) => inside(p[0], ...r.at))!;
  const half = (code: string): Ring => {
    const [poly, ...more] = parts(
      countries.find(
        (f) =>
          (f.properties as unknown as { ADM0_A3: string }).ADM0_A3 === code,
      )!,
    );
    assert(!more.length && poly.length === 1, code);
    // The two files round the same shore differently.
    return poly[0].map(
      ([x, y]) =>
        island[0].find(([a, b]) => Math.hypot(a - x, b - y) < 1e-5) ?? [x, y],
    );
  };
  const north = half(r.sides.north),
    south = half(r.sides.south);
  const total = area([[north]]) + area([[south]]);
  assert(Math.abs(total - area([island])) < 0.1, `${r.id}: ${total}`);

  setFragments(earlier, true);
  const sides = { north: [] as ZonePiece[], south: [] as ZonePiece[] };
  const fills: Fill[] = [];
  for (const [from, to] of r.years)
    for (let start = from, end; start <= to; start = end + 1) {
      const e = epochs().find((e) => e.start <= start && e.end >= start)!;
      const version = fragmentVersions(start).join();
      end = start;
      while (
        end < Math.min(e.end, to) &&
        fragmentVersions(end + 1).join() === version
      )
        end++;
      const state = applyFragments(load(e.file), start);
      const found = { north: 0, south: 0 };
      for (const f of state)
        for (const poly of parts(f)) {
          const b = bounds([poly]);
          if (
            b[0] < r.box[0] ||
            b[1] < r.box[1] ||
            b[2] > r.box[2] ||
            b[3] > r.box[3]
          )
            continue;
          const side =
            area(intersect([poly], [island])) > area([island]) / 2
              ? "south"
              : "north";
          if (!f.properties.group) found[side]++;
          const key = fragmentKey(poly[0]),
            { id } = f.properties;
          const last = sides[side].find(
            (p) => p.id === id && p.key === key && p.end === start - 1,
          );
          if (last) last.end = end;
          else if (
            !sides[side].some(
              (p) => p.id === id && p.key === key && p.start === start,
            )
          )
            sides[side].push({ id, key, to: null, start, end });
        }
      assert(found.south === 1 && found.north < 2, `${r.id}: ${start}`);
      if (found.north) continue;
      const [holder] = at(
        index(state.filter((f) => !f.properties.group)),
        ...r.capital,
      );
      const last = fills.at(-1);
      if (last?.to === holder.id && last.end === start - 1) last.end = end;
      else fills.push({ to: holder.id, start, end, ring: north, apart: true });
    }
  for (const s of [...sides.south, ...sides.north, ...fills])
    console.log(r.id, "id" in s ? s.id : "fill " + s.to, s.start, s.end);
  const { reviewed, note_ko, sources } = r;
  const rule = { owners: [], reviewed, note_ko, sources, rows: {} };
  return [
    {
      ...rule,
      id: r.id + "-south",
      zone: { pieces: sides.south, seat: south },
    },
    {
      ...rule,
      id: r.id + "-north",
      fills,
      zone: { pieces: sides.north, seat: north },
    },
  ];
}

const towns: SmallZone[] = [];
const out: FragmentRule[] = [];
for (const r of recipes) {
  if (!r.like) continue;
  restored.push({
    id: r.id,
    owners: [],
    reviewed: r.reviewed,
    note_ko: r.note_ko,
    sources: r.sources,
    ...whole(r),
  } as FragmentRule);
}
for (const r of recipes) {
  if (r.like) {
    out.push(restored.find((w) => w.id === r.id)!);
    continue;
  }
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
out.push(...(await zoned(out)));
for (const r of splits) out.push(...(await divided(r, out)));
writeFileSync("src/data/small-zones.json", JSON.stringify(towns) + "\n");
writeFileSync("src/data/source-fragments.json", JSON.stringify(out) + "\n");
