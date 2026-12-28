// Pin the stray pieces named in data-src/source-fragments.json. A recipe either
// names its pieces by a point inside each (at), or sweeps up every small one.
// Usage: node scripts/build-source-fragments.ts
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import type { MultiPolygon, Polygon, Ring } from "polygon-clipping";
import { toPolities, type PolityFeature } from "../src/data/loader.ts";
import {
  fragmentKey,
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

const out: FragmentRule[] = [];
for (const r of recipes) {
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
