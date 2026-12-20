import { landRuns } from "./shore.ts";
import type { CoastAtlas, CoastTile } from "../../src/globe/world-coast.ts";
import { surface } from "../../src/globe/surface.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
import clip, {
  type MultiPolygon,
  type Polygon,
  type Pair,
} from "polygon-clipping";
import { area, bounds, intersect, overlaps } from "../remaining/measure.ts";
import { detailedLand } from "../build-land.ts";
import { shoreDistance } from "./gaps.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";

type Box = ReturnType<typeof bounds>;
type Fill = [string, Polygon];
export function windows(a: Pair, b: Pair) {
  const t = new Set([0, 1]);
  for (const j of [0, 1])
    for (
      let i = Math.floor(2 * Math.min(a[j], b[j])) + 1;
      i < 2 * Math.max(a[j], b[j]);
      i++
    )
      t.add((i / 2 - a[j]) / (b[j] - a[j]));
  const points = [...t].sort((u, v) => u - v);
  return points
    .slice(1)
    .map((p, i) =>
      a.map((x, j) => Math.floor(2 * x + (p + points[i]) * (b[j] - x))),
    );
}
function rect([x, y, u, v]: Box): Polygon {
  return [
    [
      [x, y],
      [u, y],
      [u, v],
      [x, v],
      [x, y],
    ],
  ];
}
export function measurePatch(
  land: MultiPolygon,
  fills: Fill[],
  box?: Box,
  neighbours: MultiPolygon = [],
  water?: (a: Pair, b: Pair) => [number, number][],
) {
  const screen = water ? { dry: 0, water: 0 } : undefined;
  function trace(a: Pair, b: Pair, length: number) {
    if (!water || !screen) return;
    const fraction = water(a, b).reduce((sum, [lo, hi]) => sum + hi - lo, 0);
    screen.water += length * fraction;
    screen.dry += length * (1 - fraction);
  }
  const seam = (a: Pair, b: Pair) =>
    !!box && box.some((x, i) => a[i % 2] === x && b[i % 2] === x);
  const byId = new Map<string, MultiPolygon>();
  for (const [id, p] of fills) {
    const hit = intersect(land, [p]);
    if (!hit.length) continue;
    const prev = byId.get(id);
    byId.set(id, prev ? clip.union(prev, hit) : hit);
  }
  const layers = [...byId.values()];
  let covered = layers.length ? clip.union(layers[0], ...layers.slice(1)) : [];
  // Re-clipping an already covered island can introduce nearly collinear
  // vertices. Use the original land ring only after direct containment proof.
  if (!box && layers.length === 1) {
    const owner = byId.keys().next().value;
    if (
      fills.some(([id, p]) => id === owner && !clip.difference(land, p).length)
    )
      covered = land;
  }
  let gap: MultiPolygon;
  let direct = false;
  if (covered === land) gap = [];
  else if (!covered.length) gap = land;
  else {
    try {
      gap = clip.difference(land, covered);
    } catch (error) {
      // Re-intersecting a computed coastal vertex can separate coincident
      // endpoints by a few ulps. Subtract the original fills in one sweep.
      if (
        !(error instanceof Error) ||
        (!error.message.startsWith("Unable to complete output ring") &&
          !(
            error.message.startsWith("Unable to find segment #") &&
            error.message.endsWith("in SweepLine tree.")
          ) &&
          error.message !==
            "Infinite loop when passing sweep line over endpoints (too many sweep line segments).")
      )
        throw error;
      direct = true;
      gap = clip.difference(land, ...fills.map(([, p]) => p));
      assert(Math.abs(area(land) - area(covered) - area(gap)) < 0.01);
    }
  }
  const extent = bounds(land),
    lat = (extent[1] + extent[3]) / 2;
  const size = area(land),
    painted = area(covered),
    unfilled = area(gap);
  let open = false,
    maximum: number | null = null,
    coast = 0,
    exposed = 0;
  const rad = Math.PI / 180,
    s = Math.sin(lat * rad),
    e = 0.0066943799901413165,
    k = 1 - e * s * s;
  const dx = (6378.137 * rad * Math.cos(lat * rad)) / Math.sqrt(k),
    dy = (6378.137 * rad * (1 - e)) / Math.pow(k, 1.5);
  for (const line of gap.flat())
    for (let i = 1; i < line.length; i++) {
      if (seam(line[i - 1], line[i])) {
        open = true;
        continue;
      }
      coast += Math.hypot(
        (line[i][0] - line[i - 1][0]) * dx,
        (line[i][1] - line[i - 1][1]) * dy,
      );
    }
  if (covered.length) {
    let shore = 0;
    maximum = 0;
    for (const part of land) {
      const uncovered = direct
        ? land.length === 1
          ? gap
          : clip.difference(part, ...fills.map(([, p]) => p))
        : undefined;
      const m = shoreDistance(
        covered,
        part,
        lat,
        seam,
        neighbours,
        trace,
        uncovered,
      );
      shore += m.coast;
      maximum = Math.max(maximum, m.maximum);
    }
    exposed = Math.max(0, coast - shore);
    coast = shore;
  }
  return {
    screen,
    land: size,
    filled: painted,
    unfilled,
    duplicate:
      layers.length < 2
        ? 0
        : Math.max(0, layers.reduce((a, b) => a + area(b), 0) - painted),
    open,
    coast,
    maximum,
    exposed,
    ids: [...byId.keys()],
  };
}
type Span = [boolean, number, number?];
export function connected(spans: Span[], closed: boolean) {
  const runs: number[] = [];
  let last = false;
  for (const [empty, length] of spans) {
    if (empty) {
      if (last) runs[runs.length - 1] += length;
      else runs.push(length);
    }
    last = empty;
  }
  if (closed && runs.length > 1 && spans[0][0] && last) runs[0] += runs.pop()!;
  return runs;
}
export function sourceKey(p: number, x: number, y: number) {
  if (p === 3386) return "geoje";
  if (p === 1050 || [5528, 5534, 5535].includes(p)) return "zhoushan";
  if (p === 1371) return "lantau";
  if (x >= 124 && y >= 37.5) return "north-korea";
  if (x >= 124) return "samhan";
  if (y >= 39) return "liaodong";
  if (y >= 34) return "shandong";
  if (y >= 30) return "yangtze";
  if (y >= 27.3) return "zhejiang";
  if (x >= 117) return "fujian";
  if (x >= 109) return "pearl";
  return "red-river";
}
// Keep the entire unfilled shore run, including fully empty neighbours.
// Work on original edges to avoid introducing artificial tile endpoints.
export function lengths(
  edges: number[][],
  changes: [number, [number, number, number[]][]][],
  land: MultiPolygon,
) {
  const table = new Map(changes);
  const ids = new Map<number, number[]>();
  let spans: Span[] = [],
    previous = -2,
    polygon = -1,
    ring = -1;
  function flush() {
    if (!spans.length) return;
    const closed =
      spans[0][2] !== undefined &&
      edges[spans[0][2]][2] === 0 &&
      previous === land[polygon][ring].length - 2;
    const runs = connected(spans, closed);
    let pos = -1,
      last = false;
    for (const [empty, , e] of spans) {
      if (empty) {
        if (!last) pos++;
        const size = runs[pos] ?? runs[0];
        assert(Number.isFinite(size));
        if (e !== undefined) {
          const arr = ids.get(e) ?? [];
          arr.push(size);
          ids.set(e, arr);
        }
      }
      last = empty;
    }
    spans = [];
  }
  for (const [e, [p, r, i]] of edges.entries()) {
    if (p !== polygon || r !== ring || i !== previous + 1) flush();
    polygon = p;
    ring = r;
    previous = i;
    const [x, y] = land[p][r][i],
      [u, v] = land[p][r][i + 1];
    const rad = Math.PI / 180,
      lat = (rad * (v + y)) / 2,
      k = 1 - 0.0066943799901413165 * Math.sin(lat) ** 2;
    const length =
      6378.137 *
      rad *
      Math.hypot(
        ((u - x) * Math.cos(lat)) / Math.sqrt(k),
        ((v - y) * 0.9933056200098587) / Math.pow(k, 1.5),
      );
    for (const [a, b, owners] of table.get(e) ?? [[0, 1, []]])
      spans.push([!owners.length, length * (b - a), e]);
  }
  flush();
  return ids;
}

export function coastWindows(
  edges: number[][],
  land: MultiPolygon,
  mainland: number | number[] = 4,
) {
  const selected = new Map<string, number[]>();
  for (const [e, [p, r, i]] of edges.entries()) {
    const line = land[p][r];
    for (const key of (
      Array.isArray(mainland) ? mainland.includes(p) : p === mainland
    )
      ? windows(line[i], line[i + 1]).map((w) => [p, ...w].join())
      : [String(p)]) {
      const list = selected.get(key) ?? [];
      list.push(e);
      selected.set(key, list);
    }
  }
  return selected;
}
if (import.meta.main) {
  const dir = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const read = (p: string) => readFileSync(p, "utf8"),
    digest = (s: string) => createHash("sha256").update(s).digest("hex");
  const original = read(dir + "reverse.jsonl"),
    summary = JSON.parse(read(docs + "reverse.json"));
  assert.equal(digest(original), summary.digest);
  const [{ edges }, ...states] = original
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  const manifest = read(dir + "inventory.jsonl");
  assert.equal(digest(manifest), summary.inventory);
  const inv = manifest
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  ) as MultiPolygon;
  const atlas = JSON.parse(read("public/data/base/coast.json"));
  const inverted = (t: CoastTile): CoastTile =>
    typeof t === "number"
      ? t
        ? 0
        : 1
      : t.map((c) =>
          typeof c === "number" ? (c ? 0 : 1) : [c[0], c[2], c[1]],
        );
  const ocean: CoastAtlas = {
    overview: atlas.overview.map(inverted),
    detail: atlas.detail,
  };
  for (const id of atlas.detail)
    ocean.overview[id] = inverted(
      JSON.parse(read("public/data/base/coast/" + id + ".json")),
    );
  const water = (a: Pair, b: Pair) => landRuns(ocean, a, b);
  // Each triangle lies in a half-degree square. Project onto the
  // radial axis at the cell centre, allowing for Float32 positions.
  const minimum =
    (1 + surface.ocean) * Math.cos((Math.SQRT2 * Math.PI) / 720) - 1e-6;
  assert(
    minimum >
      1 +
        Math.max(
          surface.overlay + 0.0001,
          surface.polity + 0.0001,
          surface.path,
        ),
  );
  const overlays = runtimeOverlays(
    JSON.parse(read("public/data/overlay/east-asia.geojson")).features,
    false,
  );
  const mainland = clip.intersection(land[4], rect([95, 16, 155, 60]));
  const cells = new Map<string, MultiPolygon>(),
    polygons = new Set<number>();
  let splits = 0,
    continental = 0,
    overlapsFound = 0;
  const lines: string[] = [];
  const selected = coastWindows(edges, land);
  const cache = new Map<string, ReturnType<typeof measurePatch>>();
  const nearby = new Map<string, MultiPolygon>();
  const empty = new Map<string, ReturnType<typeof measurePatch>>();
  let shortened = 0,
    exposedWindows = 0,
    maskedWindows = 0,
    candidates = 0;
  const catalog = JSON.stringify([...selected]);
  writeFileSync(dir + "windows.json", catalog);
  const pad = (b: Box, n: number): Box => [
    b[0] - n,
    b[1] - n,
    b[2] + n,
    b[3] + n,
  ];

  for (const key of selected.keys()) {
    const [p, x, y] = key.split(",").map(Number);
    cells.set(
      key,
      p === 4
        ? intersect(mainland, [rect([x / 2, y / 2, (x + 1) / 2, (y + 1) / 2])])
        : [land[p]],
    );
  }
  for (const { view, changes } of states) {
    const continuous = lengths(edges, changes, land);
    for (const [e, hits] of changes) {
      if (!hits.some((t: [number, number, number[]]) => !t[2].length)) continue;
      splits++;
      if (edges[e][0] === 4) continental++;
    }
    const { start, file, choices } = inv[view];
    const fills: Fill[] = shoreFit(
      displayBorders(
        mergeYear(
          toPolities(JSON.parse(read("public/data/base/" + file))),
          overlays,
          start,
          new Set(choices),
        ),
      ),
      (x, y) => isLand(atlas, x, y),
    ).flatMap(({ geometry: g, properties: p }) =>
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(
        (poly) => [p.id, poly as Polygon] as Fill,
      ),
    );
    const indexed = fills.map((f) => ({
      f,
      b: bounds(f[1]),
      signature: digest(JSON.stringify(f)),
    }));
    for (const [key, refs] of selected) {
      const [p, x, y] = key.split(",").map(Number);
      const box: Box | undefined =
        p === 4 ? [x / 2, y / 2, (x + 1) / 2, (y + 1) / 2] : undefined;

      const mask = cells.get(key)!;
      assert(mask.length, key);
      polygons.add(p);
      const extent = bounds(mask);
      const here = indexed.filter((z) => overlaps(extent, z.b));
      const local = here.map((z) => z.f);
      let result = empty.get(key);
      if (local.length) {
        const hash = key + ":" + here.map((z) => z.signature).join();
        result = cache.get(hash);
        if (!result) {
          result = measurePatch(mask, local, box, [], water);
          cache.set(hash, result);
        }
      } else if (!result) {
        result = measurePatch(mask, [], box);
        empty.set(key, result);
      }
      assert(result);
      if (box && result.maximum) {
        // Throughout this batch one degree spans at least 60 km.
        const outer = pad(box, result.maximum / 60 + 1e-6);
        const extra: MultiPolygon = [];
        for (let i = Math.floor(outer[0] * 2); i < outer[2] * 2; i++)
          for (let j = Math.floor(outer[1] * 2); j < outer[3] * 2; j++) {
            const name = [4, i, j].join();
            if (name === key) continue;
            const tile: Box = [i / 2, j / 2, (i + 1) / 2, (j + 1) / 2];
            const candidates = indexed.filter((z) => overlaps(tile, z.b));
            if (!candidates.length) continue;
            if (!cells.has(name))
              cells.set(name, intersect(mainland, [rect(tile)]));
            const cell = cells.get(name)!;
            if (!cell.length) continue;
            for (const { f, signature } of candidates) {
              const k = name + ":" + signature;
              if (!nearby.has(k)) nearby.set(k, intersect(cell, [f[1]]));
              extra.push(...nearby.get(k)!);
            }
          }
        if (extra.length) {
          const previous = result.maximum;
          result = measurePatch(mask, local, box, extra, water);
          if (result.maximum! < previous - 0.001) shortened++;
        }
      }
      if (result.exposed > 0.001) {
        candidates++;
        const { dry, water: wet } = result.screen!;
        assert(
          Math.abs(result.exposed - dry - wet) < 1e-5,
          [key, view, result.exposed, dry, wet].join(),
        );
        if (dry > 0.001) exposedWindows++;
        if (wet > 0.001) maskedWindows++;
      }
      if (result.duplicate > 1e-6) overlapsFound++;
      const [w, s, e, n] = bounds(mask);
      const source = sourceKey(p, (w + e) / 2, (s + n) / 2);
      const runs = refs
        .filter((e) => continuous.has(e))
        .map((e) => [e, continuous.get(e)]);
      assert(Math.abs(result.land - result.filled - result.unfilled) < 0.001);
      lines.push(
        JSON.stringify({ view, p, box, runs, source, ...result }) + "\n",
      );
    }
  }
  assert.equal(splits, summary.split);
  const data = lines.join("");
  writeFileSync(dir + "patches.jsonl", data);
  const result = {
    reverse: summary.digest,
    ledger: digest(data),
    catalog: digest(catalog),
    shortened,
    minimum,
    candidates,
    exposedWindows,
    maskedWindows,
    mainlandWindows: [...selected.keys()].filter((k) => k.startsWith("4,"))
      .length,
    splits,
    continental,
    polygons: polygons.size,
    windows: selected.size,
    observations: lines.length,
    overlapsFound,
  };
  writeFileSync(
    docs + "patches.json",
    await format(JSON.stringify(result), { parser: "json" }),
  );
  console.log(result);
}
