import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import clip, {
  type MultiPolygon,
  type Polygon,
  type Pair,
} from "polygon-clipping";
import { area, bounds, intersect, overlaps } from "../remaining/measure.ts";
import { eraSlices, region, zones } from "./batches.ts";
import { detailedLand } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import {
  mergeDisplayYear,
  mergeYear,
  runtimeOverlays,
} from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { landRuns, checkRuns } from "./shore.ts";
import { coverage, indexFills, scanShore } from "./reverse.ts";
import { coastWindows, lengths, measurePatch } from "./patches.ts";
import type { CoastAtlas, CoastTile } from "../../src/globe/world-coast.ts";
export function periodsFor(era: number, start: number, end: number) {
  return eraSlices(start, end)
    .find((a) => a[0] === era)
    ?.slice(1);
}
export function owned(paths: number[][][][], owners: number[], zone: number) {
  const refs: number[][] = [];
  paths.forEach((m, i) =>
    m.forEach((p, j) =>
      p.forEach((r, k) =>
        r.forEach((ref, l) => {
          if (owners[ref < 0 ? ~ref : ref] === zone)
            refs.push([i, j, k, l, ref]);
        }),
      ),
    ),
  );
  return refs;
}
export function mainlands(z: number) {
  return z === 10 ? [0, 1, 4] : z === 7 || z === 8 ? [1] : [4];
}
export function isMapSeam(a: number[], b: number[]) {
  return (
    (a[0] === b[0] && Math.abs(a[0]) === 180) ||
    (a[1] === b[1] && Math.abs(a[1]) === 90)
  );
}
export function coastline(land: MultiPolygon, z: number) {
  const edges: number[][] = [];
  land.forEach((g, p) =>
    g.forEach((ring, r) =>
      ring.slice(1).forEach((b, i) => {
        const a = ring[i];
        if (a.join() !== b.join() && region(a, b) === z) edges.push([p, r, i]);
      }),
    ),
  );
  return edges;
}
type Box = ReturnType<typeof bounds>;
const rect = ([x, y, u, v]: Box): Polygon => [
  [
    [x, y],
    [u, y],
    [u, v],
    [x, v],
    [x, y],
  ],
];
const read = (f: string) => readFileSync(f, "utf8");
const json = (f: string) => JSON.parse(read(f));
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const invert = (t: CoastTile): CoastTile =>
  typeof t === "number"
    ? t
      ? 0
      : 1
    : t.map((c) => (typeof c === "number" ? (c ? 0 : 1) : [c[0], c[2], c[1]]));
export function researchKey(
  id: string,
  j: number,
  dates: number[],
  x: number,
  y: number,
) {
  if (id === "Q62943") return "Bengal";
  if (id === "Q7209" && j === 0) {
    assert(x > 108 && x < 112 && y > 18 && y < 20.3);
    assert(dates[1] < -46 || dates[0] >= -46);
    return dates[0] < -46 ? "H1" : "H2";
  }
  const name = new Map([
    ["Q7209", "Han"],
    ["Q827040", "N"],
    ["Q867227", "Au"],
  ]).get(id);
  assert(name);
  return name + (y < 18 ? "South" : x >= 108 ? "Gulf" : "Delta");
}
// Cache padded mainland blocks. The requested box stays strictly inside
// the cached block, so block seams cannot become measured coast segments.
export function windowClip(land: MultiPolygon) {
  const cache = new Map<string, MultiPolygon>();
  return (box: Box) => {
    const [x, y, u, v] = box;
    const a = 4 * Math.floor(x / 4),
      b = 4 * Math.floor(y / 4);
    if (u >= a + 6 || v >= b + 6) return intersect(land, [rect(box)]);
    const key = [a, b].join();
    if (!cache.has(key))
      cache.set(key, intersect(land, [rect([a - 1, b - 1, a + 6, b + 6])]));
    return intersect(cache.get(key)!, [rect(box)]);
  };
}
export async function auditRegion(
  era: number,
  z: number,
  extent: Box,
  study: typeof researchKey,
  outputSuffix: "" | "-replay" | "-aegean" | "-atlantic" | "-ryukyu" = "",
) {
  const pace = auditBudget();
  const root = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const name = era + "-" + zones[z] + outputSuffix;
  const dir = root + name + "/";
  mkdirSync(dir, { recursive: true });
  const summary = json(docs + "batches.json"),
    expected = summary.groups[era * zones.length + z];
  const input = read(root + "inventory.jsonl");
  assert.equal(hash(input), json(docs + "inventory.json").inventory);
  const inv = input
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  ) as MultiPolygon;
  const rawEdges = coastline(land, z);
  const closures = rawEdges.filter(([p, r, i]) =>
    isMapSeam(land[p][r][i], land[p][r][i + 1]),
  );
  const continents = mainlands(z);
  const edges = rawEdges.filter((edge) => !closures.includes(edge)),
    windows = coastWindows(edges, land, continents);
  const crops = new Map(
    continents.map((p) => {
      const mainland =
        z === 10 ? [land[p]] : clip.intersection(land[p], rect(extent));
      const crop =
        z === 10 || z === 5 || z === 6 || p === 1
          ? windowClip(mainland)
          : (box: Box) => intersect(mainland, [rect(box)]);
      return [p, crop] as const;
    }),
  );
  const patches: {
    p: number;
    box: Box | undefined;
    mask: MultiPolygon;
    edgeIds: number[];
    b: Box;
  }[] = [];
  for (const [key, edgeIds] of windows) {
    await pace();
    const [p, x, y] = key.split(",").map(Number);
    const box: Box | undefined = continents.includes(p)
      ? [x / 2, y / 2, (x + 1) / 2, (y + 1) / 2]
      : undefined;
    const mask = box ? crops.get(p)!(box) : [land[p]];
    assert(mask.length, key);
    patches.push({ p, box, mask, edgeIds, b: bounds(mask) });
  }
  const atlas: CoastAtlas = json("public/data/base/coast.json");
  const fine = { ...atlas, overview: atlas.overview.slice() };
  for (const id of atlas.detail)
    fine.overview[id] = json("public/data/base/coast/" + id + ".json");
  const ocean = { ...fine, overview: fine.overview.map(invert) };
  const all = runtimeOverlays(
    json("public/data/overlay/east-asia.geojson").features,
    false,
  );
  const ids = new Set<string>(),
    tiles = new Set<number>(),
    states = [],
    unique = new Map<string, number>();
  let arcs = 0,
    refs = 0,
    views = 0,
    parts = 0;
  const runHash = createHash("sha256"),
    queue = createHash("sha256");
  const byId: Record<string, number[]> = {};
  const catalog = {
    edges,
    windows: [...windows],
    ...(closures.length ? { closures } : {}),
  };
  writeFileSync(dir + "catalog.json", JSON.stringify(catalog));
  const scope: Box = [
    Math.min(...patches.map((p) => p.b[0])) - 1,
    Math.min(...patches.map((p) => p.b[1])) - 1,
    Math.max(...patches.map((p) => p.b[2])) + 1,
    Math.max(...patches.map((p) => p.b[3])) + 1,
  ];
  const research: Record<string, number> = {};
  const measurements = new Map<string, ReturnType<typeof measurePatch>>();
  const observations = [];
  for (const [v, state] of inv.entries()) {
    await pace();
    const raw = read(root + "graphs/" + v + ".json"),
      batch = read(root + "batches/" + v + ".json");
    runHash.update(raw);
    queue.update(batch);
    const dates = periodsFor(era, state.start, state.end);
    if (!dates) continue;
    const g = JSON.parse(raw),
      { owners } = JSON.parse(batch);
    const rows = owned(g.paths, owners, z);
    const selected = new Set(rows.map((r) => (r[4] < 0 ? ~r[4] : r[4])));
    parts += new Set(rows.map((r) => r.slice(0, 2).join())).size;
    refs += rows.length;
    arcs += selected.size;
    if (rows.length) views++;
    const runs = [...selected].map((i) => {
      const [a, b] = g.arcs[i],
        spans = landRuns(fine, a, b, tiles);
      checkRuns(fine, a, b, spans);
      return { i, a, b, spans };
    });
    const map = new Map(runs.map((r) => [r.i, r.spans]));
    for (const [i, , , , r] of rows) {
      const id = state.output[i][0];
      ids.add(id);
      const a = (byId[id] ??= [0, 0, 0]);
      const s = map.get(r < 0 ? ~r : r)!;
      a[
        !s.length ? 1 : s.length === 1 && s[0][0] === 0 && s[0][1] === 1 ? 0 : 2
      ]++;
    }
    const byArc = new Map(runs.map((r) => [r.i, r]));
    const holds = rows.map(([i, j, , , r]) => {
      const id = state.output[i][0];
      const { a, b } = byArc.get(r < 0 ? ~r : r)!;
      const key = study(id, j, dates, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      research[key] = (research[key] ?? 0) + 1;
      return [id, state.output[i][2], key];
    });
    const base = toPolities(json("public/data/base/" + state.file));
    const shown = shoreFit(
      displayBorders(
        (name === "4-east-asia" || name === "4-east-asia-replay"
          ? mergeYear
          : mergeDisplayYear)(base, all, dates[0], new Set(state.choices)),
      ),
      (x, y) => isLand(atlas, x, y),
    );
    const features = shown
      .flatMap(({ geometry: g, properties: p }, i) =>
        (
          (g.type === "Polygon"
            ? [g.coordinates]
            : g.coordinates) as MultiPolygon
        ).map((poly, j) => ({ i, j, id: p.id, poly, b: bounds(poly) })),
      )
      .filter((f) => overlaps(f.b, scope));
    const signature = hash(
      JSON.stringify(features.map(({ id, poly }) => [id, poly])),
    );
    if (!unique.has(signature)) {
      const key = unique.size;
      unique.set(signature, key);
      const idx = indexFills(features.map((f) => [f.poly])),
        names = features.map((f) => f.id);
      const counts = { empty: 0, full: 0, split: 0, overlap: 0 };
      const changes: [number, ReturnType<typeof scanShore>][] = [];
      edges.forEach(([p, r, i], e) => {
        const ring = land[p][r],
          hits = scanShore(idx, ring[i], ring[i + 1]);
        const { status } = coverage(hits, names);
        counts[status]++;
        if (status !== "empty") changes.push([e, hits]);
      });
      const continuous = [...lengths(edges, changes, land)];
      const indexed = features.map((f) => ({
        ...f,
        sig: hash(JSON.stringify([f.id, f.poly])),
      }));
      const results: ReturnType<typeof measurePatch>[] = [];
      for (const [w, { p, box, mask, b }] of patches.entries()) {
        await pace();
        const near = indexed.filter((f) => overlaps(b, f.b));
        const k: string = w + ":" + near.map((f) => f.sig).join();
        if (!measurements.has(k)) {
          const fills = near.map((f) => [f.id, f.poly] as [string, Polygon]);
          const water = (a: Pair, b: Pair) => landRuns(ocean, a, b);
          const result = measurePatch(mask, fills, box, [], water);
          measurements.set(k, result);
        }
        let result: ReturnType<typeof measurePatch> = measurements.get(k)!;
        if (box && result.maximum) {
          const pad =
            result.maximum /
              (z === 10 ? 15 : z === 1 ? 90 : z === 3 || z === 5 ? 32 : 80) +
            0.00001;
          const extent: Box = [
            box[0] - pad,
            box[1] - pad,
            box[2] + pad,
            box[3] + pad,
          ];
          const nearby = indexed.filter((f) => overlaps(extent, f.b));
          const key = k + "-" + nearby.map((f) => f.sig).join();
          if (!measurements.has(key)) {
            const extra = crops.get(p)!(extent);
            const neighbours = nearby.flatMap((f) =>
              intersect(extra, [f.poly]),
            );
            measurements.set(
              key,
              measurePatch(
                mask,
                near.map((f) => [f.id, f.poly]),
                box,
                neighbours,
                (a, b) => landRuns(ocean, a, b),
              ),
            );
          }
          result = measurements.get(key)!;
        }
        assert(
          result.duplicate < 0.001 &&
            Math.abs(area(mask) - result.filled - result.unfilled) < 0.01,
          [v, p, w, result.duplicate].join(),
        );
        results.push(result);
      }
      const file = JSON.stringify({
        names,
        counts,
        changes,
        continuous,
        results,
      });
      writeFileSync(dir + key + ".json", file);
      observations.push({
        signature,
        digest: hash(file),
        counts,
        exposures: results.filter((a) => a.exposed > 0.001).length,
        filled: results.filter((a) => a.filled > 0).length,
      });
    }
    states.push({
      v,
      dates,
      choices: state.choices,
      rows,
      holds,
      runs,
      features: features.map(({ i, j, id }) => [i, j, id]),
      observation: unique.get(signature),
    });
  }
  assert.equal(runHash.digest("hex"), summary.graph);
  assert.equal(queue.digest("hex"), summary.digest);
  assert.deepEqual(
    [arcs, refs, views, parts, ids.size],
    [
      expected.arcs,
      expected.refs,
      expected.views,
      expected.parts,
      expected.countries,
    ],
  );
  const ledger = JSON.stringify(states);
  writeFileSync(dir + "states.json", ledger);
  const report = {
    expected,
    research,
    byId,
    tiles: [...tiles].sort((a, b) => a - b),
    edges: edges.length,
    windows: windows.size,
    states: states.length,
    ledger: hash(ledger),
    catalog: hash(JSON.stringify(catalog)),
    observations,
    sequence: states.map((r) => [r.v, r.observation]),
  };
  writeFileSync(
    docs + name + ".json",
    await format(JSON.stringify(report), { parser: "json" }),
  );
  console.log(byId, edges.length, windows.size, observations.length);
}

if (import.meta.main) await auditRegion(0, 1, [88, -16, 146, 29], researchKey);
