import { zhoushanViews } from "./approved-views.ts";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { detailedLand } from "../build-land.ts";
import { region } from "./batches.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
type P = number[];
type Segment = { a: P; b: P; owner: number; part: number };
type Interval = [number, number, number[]];
const band = (y: number) => Math.floor(y * 4);
export function indexFills(maps: P[][][][]) {
  const bands = new Map<number, Segment[]>();
  let part = 0;
  for (const [owner, multi] of maps.entries())
    for (const poly of multi) {
      for (const ring of poly) {
        assert.deepEqual(ring[0], ring.at(-1));
        for (let i = 1; i < ring.length; i++) {
          const a = ring[i - 1],
            b = ring[i];
          if (a[0] === b[0] && a[1] === b[1]) continue;
          const edge = { a, b, owner, part };
          for (
            let j = band(Math.min(a[1], b[1]));
            j <= band(Math.max(a[1], b[1]));
            j++
          ) {
            const list = bands.get(j) ?? [];
            list.push(edge);
            bands.set(j, list);
          }
        }
      }
      part++;
    }
  return bands;
}
// Even-odd within one component, union between components. A point exactly
// on a contour belongs to its closed polygon. This screen measures coverage,
// not jurisdiction or the landward side of an inherited coincident boundary.
function owners(bands: ReturnType<typeof indexFills>, x: number, y: number) {
  const inside = new Map<number, number>(),
    ids = new Set<number>();
  for (const { a, b, owner, part } of bands.get(band(y)) ?? []) {
    if (
      y < Math.min(a[1], b[1]) ||
      y > Math.max(a[1], b[1]) ||
      x > Math.max(a[0], b[0]) + 1e-12
    )
      continue;
    const u = b[0] - a[0],
      v = b[1] - a[1],
      cross = u * (y - a[1]) - v * (x - a[0]);
    if (
      x >= Math.min(a[0], b[0]) - 1e-12 &&
      Math.abs(cross) <= 1e-12 * Math.hypot(u, v)
    )
      ids.add(owner);
    if (a[1] > y !== b[1] > y && (v > 0 ? cross > 0 : cross < 0)) {
      if (inside.has(part)) inside.delete(part);
      else inside.set(part, owner);
    }
  }
  return [...new Set([...ids, ...inside.values()])].sort((a, b) => a - b);
}
export function scanShore(bands: ReturnType<typeof indexFills>, a: P, b: P) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = dx * dx + dy * dy;
  assert(len > 0);
  const cuts = [0, 1];
  function add(t: number) {
    if (t > 1e-12 && t < 1 - 1e-12) cuts.push(t);
  }
  for (let j = band(Math.min(a[1], b[1])); j <= band(Math.max(a[1], b[1])); j++)
    for (const { a: c, b: d } of bands.get(j) ?? []) {
      if (
        Math.max(c[0], d[0]) < Math.min(a[0], b[0]) ||
        Math.min(c[0], d[0]) > Math.max(a[0], b[0])
      )
        continue;
      const u = d[0] - c[0],
        v = d[1] - c[1],
        x = c[0] - a[0],
        y = c[1] - a[1],
        det = dx * v - dy * u;
      if (det === 0) {
        if (Math.abs(x * dy - y * dx) <= 1e-12 * Math.sqrt(len)) {
          add((x * dx + y * dy) / len);
          add(((x + u) * dx + (y + v) * dy) / len);
        }
      } else {
        const s = (x * dy - y * dx) / det;
        if (s >= -1e-12 && s <= 1 + 1e-12) add((x * v - y * u) / det);
      }
    }
  cuts.sort((a, b) => a - b);
  const out: Interval[] = [];
  let start = 0;
  for (const end of cuts) {
    if (end - start <= 1e-12 && end !== 1) continue;
    const t = (start + end) / 2,
      ids = owners(bands, a[0] + dx * t, a[1] + dy * t),
      last = out.at(-1);
    if (last && last[2].join() === ids.join()) last[1] = end;
    else out.push([start, end, ids]);
    start = end;
  }
  return out;
}
export function coverage(hits: Interval[], ids: string[]) {
  let start = 0,
    shared = false,
    overlap = false,
    gap = false,
    filled = false;
  for (const [a, b, row] of hits) {
    assert(a === start && a < b && b <= 1);
    start = b;
    const countries = new Set(
      row.map((i) => {
        assert(ids[i]);
        return ids[i];
      }),
    );
    if (countries.size < row.length) shared = true;
    if (countries.size > 1) overlap = true;
    if (row.length) filled = true;
    else gap = true;
  }
  assert.equal(start, 1);
  return {
    status: overlap ? "overlap" : !filled ? "empty" : gap ? "split" : "full",
    shared,
  } as const;
}
export function checkClaim(hits: Interval[], ids: string[], expected: string) {
  assert.equal(coverage(hits, ids).status, "full");
  for (const [, , indexes] of hits)
    assert(indexes.every((k) => ids[k] === expected));
}
if (import.meta.main) {
  const path = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  );
  const edges: [number, number, number][] = [];
  for (const [p, poly] of land.entries())
    for (const [r, ring] of poly.entries())
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1],
          b = ring[i];
        if (region(a, b) === 0 && a.join() !== b.join())
          edges.push([p, r, i - 1]);
      }
  const atlas = read("public/data/base/coast.json");
  const overlays = runtimeOverlays(
    read("public/data/overlay/east-asia.geojson").features,
    false,
  );
  const data = readFileSync(path + "inventory.jsonl", "utf8");
  const hash = (s: string) => createHash("sha256").update(s).digest("hex");
  assert.equal(hash(data), read(docs + "inventory.json").inventory);
  const digest = createHash("sha256");
  let views = 0,
    shared = 0,
    confirmed = 0,
    lantau = 0,
    peninsula = 0;
  const counts = { empty: 0, full: 0, split: 0, overlap: 0 };
  const reached = new Set<number>();
  const lines = [JSON.stringify({ edges }) + "\n"];
  for (const [v, line] of data.trim().split("\n").entries()) {
    const { start, file, choices, recipes } = JSON.parse(line);
    if (start >= 0) continue;
    const base = toPolities(read("public/data/base/" + file));
    const fills = shoreFit(
      displayBorders(mergeYear(base, overlays, start, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
    );
    const index = indexFills(
      fills.map(({ geometry: g }) =>
        g.type === "Polygon" ? [g.coordinates] : g.coordinates,
      ),
    );
    const ids = fills.map((f) => f.properties.id);
    // Use dates independently of feature selection. A missing overlay must fail.
    const expectedZ =
      start >= -212 && start <= -207
        ? "Q7183"
        : start >= -202 && start <= -1
          ? "Q7209"
          : null;
    const expectedL =
      start >= -210 && start <= -207
        ? "Q7183"
        : start >= -204 && start <= -112
          ? "Q827040"
          : start >= -110 && start <= -1
            ? "Q7209"
            : null;
    const theory = "nangnang-peninsula-100";
    if (choices.includes("nangnang-peninsula")) {
      const row = overlays.find((f) => f.properties.id === theory);
      assert(row?.geometry && recipes.includes(theory));
      const ring = row.geometry.coordinates[0];
      for (const segment of row.properties.segments) {
        if (
          segment.unsupported ||
          row.properties.anchors?.[segment.anchor].kind !== "coast"
        )
          continue;
        for (let i = segment.start; i < segment.end; i++) {
          checkClaim(scanShore(index, ring[i], ring[i + 1]), ids, theory);
          peninsula++;
        }
      }
    } else assert(!ids.includes(theory));
    const changes: [number, Interval[]][] = [];
    for (const [e, [p, r, i]] of edges.entries()) {
      const ring = land[p][r],
        hits = scanShore(index, ring[i], ring[i + 1]);
      const result = coverage(hits, ids);
      counts[result.status]++;
      if (result.shared) shared++;
      if (p === 1050 && expectedZ) {
        checkClaim(hits, ids, expectedZ);
        confirmed++;
      }
      if (p === 1371 && expectedL) {
        checkClaim(hits, ids, expectedL);
        lantau++;
      }
      if (result.status === "empty") continue;
      reached.add(p);
      changes.push([e, hits]);
    }
    lines.push(
      JSON.stringify({
        view: v,
        ids,
        changes,
      }) + "\n",
    );
    views++;
  }
  assert.equal(
    views * edges.length,
    Object.values(counts).reduce((a, b) => a + b, 0),
  );
  assert.equal(
    confirmed,
    zhoushanViews(
      data
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line)),
    ) * 65,
  );
  assert.equal(
    lantau,
    66 *
      data
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line))
        .filter((s) =>
          s.recipes.some((id: string) => id.endsWith("-bce-lantau")),
        ).length,
  );
  assert(lantau > 0 && peninsula >= 122);
  const result = {
    inventory: hash(data),
    digest: digest.update(lines.join("")).digest("hex"),
    views,
    edges: edges.length,
    polygons: new Set(edges.map((e) => e[0])).size,
    ...counts,
    shared,
    zhoushan: confirmed,
    lantau,
    peninsula,
    reached: reached.size,
  };
  writeFileSync(path + "reverse.jsonl", lines.join(""));
  writeFileSync(
    docs + "reverse.json",
    await format(JSON.stringify(result), { parser: "json" }),
  );
  console.log(result);
}
