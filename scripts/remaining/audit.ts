import { clear, verify } from "./verify.ts";
import { restoreBorders } from "../../src/data/merge.ts";
import { fingerprint } from "./fingerprint.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { ok } from "node:assert/strict";
import clipping, { type MultiPolygon } from "polygon-clipping";
import { frames } from "./export.ts";
import {
  years,
  area,
  width,
  bounds,
  overlaps,
  intersect,
  qualifies,
} from "./measure.ts";
import type { PolityFeature } from "../../src/data/loader.ts";
import { cause } from "./classify.ts";
import { restoreSwappedNames } from "../build-epochs.ts";

type Props = {
  Name: string;
  Components: string;
  MemberOf: string;
  Wikidata: string;
  FromYear: number;
  ToYear: number;
  Type: string;
};
const raw: { geometry: PolityFeature["geometry"]; properties: Props }[] =
  restoreSwappedNames(
    JSON.parse(readFileSync("data-raw/cliopatria/cliopatria.geojson", "utf8"))
      .features,
  );
const relations = raw
  .map((r) => r.properties)
  .filter((p) => p.Type === "RELATION");
function parts(g: PolityFeature["geometry"]) {
  return (
    g.type === "Polygon" ? [g.coordinates] : g.coordinates
  ) as MultiPolygon;
}
const source = (row: number) => parts(raw[row].geometry);
const east: MultiPolygon = [
  [
    [
      [73, 17],
      [150, 17],
      [150, 56],
      [73, 56],
      [73, 17],
    ],
  ],
];
type Version = {
  row: number;
  id: number;
  members: number[];
  shape: MultiPolygon;
  size: number;
};
const versions = new Map<string, Version>();
function version(f: PolityFeature) {
  const { row, group } = f.properties;
  ok(row !== undefined);
  const key = JSON.stringify([row, f.geometry]);
  let v = versions.get(key);
  if (!v) {
    const shape = parts(f.geometry);
    v = {
      row,
      id: versions.size,
      members: group?.members ?? [],
      shape,
      size: area(shape),
    };
    versions.set(key, v);
  }
  return v;
}
function checkLinks(x: Props, y: Props) {
  for (const field of [x.Components, x.MemberOf])
    ok(!field.split(";").includes(y.Name));
  for (const link of [" subject to ", " nominally subject to "]) {
    const name = "(" + x.Name + link + y.Name + ")";
    ok(
      !relations.some(
        (r) =>
          r.Name === name &&
          Math.max(x.FromYear, y.FromYear, r.FromYear) <=
            Math.min(x.ToYear, y.ToYear, r.ToYear),
      ),
      name,
    );
  }
}
function compare(a: Version, b: Version) {
  const g = intersect(a.shape, b.shape);
  const km2 = area(g),
    small = Math.min(a.size, b.size);
  if (!km2 || !qualifies(km2, small)) return;
  const p = raw[a.row].properties,
    q = raw[b.row].properties;
  checkLinks(p, q);
  checkLinks(q, p);
  const kind = p.Components || q.Components ? "b" : "c";
  const x = source(a.row),
    y = source(b.row);
  // (A − membersA) ∩ (B − membersB) = (A ∩ B) − all direct members.
  let original = intersect(x, y);
  if (original.length) {
    const members = [...a.members, ...b.members]
      .map(source)
      .flat()
      .filter((m) => overlaps(bounds(m), bounds(original)));
    if (members.length) original = clipping.difference(original, members);
  }
  const rawKm2 = area(original),
    common = area(intersect(g, original));
  const pct = (100 * km2) / small,
    w = width(g);
  let trim: number | undefined;
  if (kind === "c" && km2 < 300 && pct < 5 && w < 4 && !original.length) {
    if (!clipping.difference(g, y).length) trim = a.row;
    else if (!clipping.difference(g, x).length) trim = b.row;
  }
  return {
    a,
    b,
    g,
    kind,
    first: p.Name,
    second: q.Name,
    id1: p.Wikidata,
    id2: q.Wikidata,
    category: cause(p.Name, q.Name, common),
    km2,
    pct,
    w,
    rawKm2,
    common,
    eastKm2: area(intersect(g, east)),
    trim,
  };
}
type Hit = NonNullable<ReturnType<typeof compare>>;
const cache = new Map<string, Hit | undefined>();
function survey(list: Version[]) {
  const hits: Hit[] = [];
  for (const [i, a] of list.entries()) {
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (!overlaps(bounds(a.shape), bounds(b.shape))) continue;
      const [x, y] = a.id < b.id ? [a, b] : [b, a];
      const key = x.id + "-" + y.id;
      if (!cache.has(key)) {
        try {
          cache.set(key, compare(x, y));
        } catch (e) {
          console.error(x.row, y.row);
          throw e;
        }
      }
      const hit = cache.get(key);
      if (hit) hits.push(hit);
    }
  }
  return hits;
}
const slices = [];
for (const { rows, ...span } of frames()) {
  const list = rows.map(version);
  const hits = survey(list);
  slices.push({ rows, list, hits, ...span });
  if (slices.length % 100 === 0)
    console.log("Measured", slices.length, "intervals");
}

// A pin applies across views. One third-party contact vetoes the entire cut.
const pairs = new Map<number, number>();
const blocked = new Set<number>();
for (const { hits, list } of slices)
  for (const { a, b, trim, g } of hits) {
    if (trim === undefined) continue;
    const keep = trim === a.row ? b.row : a.row;
    if (
      !clear(
        g,
        list.filter((v) => v !== a && v !== b).map((v) => v.shape),
      )
    )
      blocked.add(trim);
    ok(
      !pairs.has(trim) || pairs.get(trim) === keep,
      "Conflicting cuts for " + trim,
    );
    pairs.set(trim, keep);
  }
for (const row of blocked) pairs.delete(row);
for (const keep of pairs.values()) ok(!pairs.has(keep));

const key = (a: number, b: number) => (a < b ? a + "-" + b : b + "-" + a);
const groups = new Map<
  string,
  {
    view: string;
    hit: Hit;
    cut: boolean;
    periods: number[][];
    count: number;
    duration: number;
  }
>();
let changes = 0,
  maximum = 0;
// Apply the proposed list through the renderer before publishing either file.
const seen = new Set<number>();
for (const { rows, list, hits, view, start, end } of slices) {
  ok(
    new Set(list.map((v) => v.row)).size === list.length,
    "Ambiguous source rows",
  );
  const after = restoreBorders(rows, pairs).map(version);
  const removed = new Set<string>();
  for (const [i, v] of list.entries()) {
    const keep = pairs.get(v.row);
    const other =
      keep === undefined ? undefined : list.find((x) => x.row === keep);
    if (!other) {
      ok(after[i] === v);
      continue;
    }
    const hit = hits.find(
      (h) => h.trim === v.row && (h.a === other || h.b === other),
    );
    ok(hit && hit.category === "i" && after[i] !== v, String(v.row));
    maximum = Math.max(maximum, verify(v.shape, other.shape, after[i].shape));
    seen.add(v.row);
    removed.add(key(v.row, other.row));
    changes++;
  }
  ok(after.length === list.length);
  const remaining = new Map(
    survey(after).map((h) => [key(h.a.row, h.b.row), h.km2]),
  );
  for (const hit of hits) {
    const { a, b } = hit;
    const id = key(a.row, b.row);
    const cut = removed.has(id);
    if (!cut) {
      ok(Math.abs(remaining.get(id)! - hit.km2) < 1e-6, id);
      remaining.delete(id);
    }
    const label = [view, a.id, b.id, cut].join();
    const group = groups.get(label) ?? {
      view,
      hit,
      cut,
      periods: [],
      count: 0,
      duration: 0,
    };
    const last = group.periods.at(-1);
    if (last && last[1] + 1 === start) last[1] = end || -1;
    else group.periods.push([start, end || -1]);
    group.count++;
    group.duration += years(start, end);
    groups.set(label, group);
  }
  ok(!remaining.size);
}
ok(seen.size === pairs.size);
const csv = [
  "view,class,cause,status,first,second,row1,row2,id1,id2,periods,slices,years,km2,pct,widthKm,rawKm2,commonKm2,eastKm2,km2Years",
];
for (const { view, hit: h, cut, periods, count, duration } of groups.values()) {
  csv.push(
    [
      view,
      h.kind,
      h.category,
      cut ? "cut" : "kept",
      h.first,
      h.second,
      h.a.row,
      h.b.row,
      h.id1,
      h.id2,
      periods.map((p) => p.join("..")).join(" "),
      count,
      duration,
      ...[
        h.km2,
        h.pct,
        h.w,
        h.rawKm2,
        h.common,
        h.eastKm2,
        h.km2 * duration,
      ].map((n) => n.toFixed(6).replace(/(\.\d*?[0-9])0+$/, "$1")),
    ]
      .map((x) =>
        /[",\n]/.test(String(x))
          ? '"' + String(x).replaceAll('"', '""') + '"'
          : x,
      )
      .join(","),
  );
}
const entries = [...pairs].sort(([a], [b]) => a - b);
console.log({ frames: slices.length, pairs: pairs.size, changes, maximum });
writeFileSync("docs/review/full-border-overlaps.csv", csv.join("\n") + "\n");
writeFileSync(
  "src/data/slivers.json",
  entries.length
    ? "[\n" +
        entries.map(([a, b]) => "  [" + a + ", " + b + "]").join(",\n") +
        "\n]\n"
    : "[]\n",
);
writeFileSync("scripts/remaining/slivers.sha256", fingerprint(entries) + "\n");
