import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
import { detailedLand } from "../build-land.ts";
import type { graph } from "./graph.ts";
type P = number[];
type Edge = [P, P];
type Kind = "dry" | "mixed" | "wet";
function point(a: P, b: P, p: P) {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    x = p[0] - a[0],
    y = p[1] - a[1];
  const t = Math.min(1, Math.max(0, (x * u + y * v) / (u * u + v * v) || 0));
  return Math.hypot(x - u * t, y - v * t);
}
export function distance(a: P, b: P, c: P, d: P) {
  const side = (x: P, y: P, z: P) =>
    (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]);
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0)
    return 0;
  return Math.min(
    point(a, b, c),
    point(a, b, d),
    point(c, d, a),
    point(c, d, b),
  );
}
// This batch's source indices are BEFORE D3 winding. The caller checks
// each pair of coordinates against the versioned source before using them.
export function review(recipe: string | null, k: number, kind: Kind) {
  assert(["dry", "mixed", "wet"].includes(kind));
  if (!recipe) return "unverified";
  if (recipe === "nangnang-peninsula-100") {
    assert(k >= 0 && k < 132);
    return (k >= 1 && k < 59) || (k >= 62 && k < 126)
      ? "coast-anchor"
      : "documented-gap";
  }
  assert(
    [
      "qin-212-bce-zhoushan",
      "han-202-bce-zhoushan",
      "qin-210-bce-lantau",
      "nanyue-204-bce-lantau",
      "han-110-bce-lantau",
    ].includes(recipe),
  );
  return "island";
}
import { sourceKey } from "./patches.ts";
export function reason(kind: Kind, offset: number | null, shared: boolean) {
  if (kind === "wet") return "ocean-mask";
  if (kind === "mixed") return "coast-cut";
  if (offset === null) return "inland-screen";
  return shared ? "common-frontier" : "near-shore";
}
export function evidenceGroup(
  id: string,
  rows: number[],
  from: number,
  to: number,
  edge: Edge,
  owners: string[],
) {
  return JSON.stringify([
    id,
    rows,
    from,
    to,
    [...edge].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    [...owners].sort(),
  ]);
}
type Case = [number | null, string, string];
export function coastalQueue(keys: string[], cases: Case[]) {
  const rows = new Map<
    string,
    {
      from: number;
      to: number;
      n: number;
      unique: Set<number>;
      counts: number[];
      sectors: Set<string>;
    }
  >();
  for (const [i, basis, sector] of cases) {
    if (i === null || basis === "inland-screen") continue;
    const [id, source, from, to] = JSON.parse(keys[i]);
    const name = [id, source.join("|")].join();
    const row = rows.get(name) ?? {
      from,
      to,
      n: 0,
      unique: new Set<number>(),
      counts: [0, 0, 0, 0],
      sectors: new Set<string>(),
    };
    row.from = Math.min(from, row.from);
    row.to = Math.max(to, row.to);
    row.n++;
    row.unique.add(i);
    row.sectors.add(sector);
    const j = [
      "coast-cut",
      "ocean-mask",
      "near-shore",
      "common-frontier",
    ].indexOf(basis);
    assert(j >= 0);
    row.counts[j]++;
    rows.set(name, row);
  }
  return [...rows]
    .map(([name, r]) =>
      [
        name,
        r.from,
        r.to,
        r.n,
        r.unique.size,
        ...r.counts,
        [...r.sectors].sort().join("|"),
        "unverified",
      ].join(),
    )
    .sort();
}
if (import.meta.main) {
  const dir = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const read = (p: string) => readFileSync(p, "utf8"),
    digest = (v: string) => createHash("sha256").update(v).digest("hex");
  const input = read(dir + "east-bce.jsonl"),
    summary = JSON.parse(read(docs + "east-bce.json"));
  assert.equal(digest(input), summary.runs);
  const inventory = read(dir + "inventory.jsonl");
  assert.equal(
    digest(inventory),
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const inv = inventory
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  );
  const cells = new Map<number, Edge[]>();
  function visit([a, b]: Edge, pad: number, fn: (id: number) => void) {
    for (
      let i = Math.floor(Math.min(a[0], b[0]) - pad);
      i <= Math.floor(Math.max(a[0], b[0]) + pad);
      i++
    )
      for (
        let j = Math.floor(Math.min(a[1], b[1]) - pad);
        j <= Math.floor(Math.max(a[1], b[1]) + pad);
        j++
      )
        fn(i * 256 + j);
  }
  for (const poly of land)
    for (const ring of poly)
      for (let i = 1; i < ring.length; i++) {
        const e: Edge = [ring[i - 1], ring[i]];
        visit(e, 0, (id) => {
          const list = cells.get(id) ?? [];
          list.push(e);
          cells.set(id, list);
        });
      }
  const indexed = new Map<string, number | null>();
  // Degree distances only rank candidates. A null means no coast within
  // the one-degree search radius. Never use this to assign land.
  function nearest(e: Edge) {
    const key = e.join("|");
    if (!indexed.has(key)) {
      let best = Infinity;
      visit(e, 1, (id) => {
        for (const [c, d] of cells.get(id) ?? [])
          best = Math.min(best, distance(...e, c, d));
      });
      indexed.set(key, best <= 1 ? best : null);
    }
    return indexed.get(key)!;
  }
  const overlays = JSON.parse(
    read("public/data/overlay/east-asia.geojson"),
  ).features;
  const counts = {
    "coast-anchor": 0,
    island: 0,
    "documented-gap": 0,
    unverified: 0,
  };
  const ids = new Map<
    string,
    {
      dry: number;
      wet: number;
      mixed: number;
      nearDry: number;
      parts: number;
      claimed: number;
    }
  >();
  const lines: string[] = [];
  const groups = new Map<string, number>();
  const cases: Case[] = [];
  const holds: Record<string, number> = {};
  for (const raw of input.trim().split("\n")) {
    const { view, land } = JSON.parse(raw);
    const g = JSON.parse(read(dir + "graphs/" + view + ".json")) as ReturnType<
      typeof graph
    >;
    const kinds = new Map<number, Kind>();
    for (const [k, r] of land)
      kinds.set(
        k,
        !r.length
          ? "wet"
          : r.length === 1 && r[0][0] === 0 && r[0][1] === 1
            ? "dry"
            : "mixed",
      );
    const owners = new Map<number, Set<string>>();
    for (const [i, m] of g.paths.entries())
      for (const ref of m.flat(2)) {
        const k = ref < 0 ? ~ref : ref;
        if (!kinds.has(k)) continue;
        const set = owners.get(k) ?? new Set<string>();
        set.add(inv[view].output[i][0]);
        owners.set(k, set);
      }
    for (const [i, m] of g.paths.entries()) {
      const [id, recipe] = inv[view].output[i];
      const src = recipe
        ? overlays.find(
            (f: { properties: { id: string } }) => f.properties.id === recipe,
          )?.geometry?.coordinates[0]
        : null;
      for (const [j, poly] of m.entries()) {
        const entries = [];
        const tally = ids.get(id) ?? {
          dry: 0,
          wet: 0,
          mixed: 0,
          nearDry: 0,
          parts: 0,
          claimed: 0,
        };
        for (const [h, ring] of poly.entries())
          for (const [k, ref] of ring.entries()) {
            const arc = ref < 0 ? ~ref : ref,
              kind = kinds.get(arc);
            if (!kind) continue;
            const e = g.arcs[arc];
            let sourceIndex = -1;
            if (recipe) {
              assert(src);
              sourceIndex = src.findIndex(
                (p: P, t: number) =>
                  t + 1 < src.length &&
                  ((p.join() === e[0].join() &&
                    src[t + 1].join() === e[1].join()) ||
                    (p.join() === e[1].join() &&
                      src[t + 1].join() === e[0].join())),
              );
              assert(sourceIndex >= 0);
            }
            const status = review(recipe, sourceIndex, kind),
              offset = kind === "dry" ? nearest(e) : null;
            counts[status]++;
            tally[kind]++;
            if (offset !== null) tally.nearDry++;
            if (status === "coast-anchor" || status === "island")
              tally.claimed++;
            const basis =
              status === "unverified"
                ? reason(kind, offset, owners.get(arc)!.size > 1)
                : status;
            const group =
              recipe ??
              (basis === "inland-screen"
                ? "inland"
                : sourceKey(
                    4,
                    (e[0][0] + e[1][0]) / 2,
                    (e[0][1] + e[1][1]) / 2,
                  ));
            if (!recipe) holds[basis] = (holds[basis] ?? 0) + 1;
            const state = inv[view];
            const identity = recipe
              ? null
              : evidenceGroup(
                  id,
                  state.output[i][2],
                  state.start,
                  Math.min(-1, state.end),
                  e,
                  [...owners.get(arc)!],
                );
            if (identity && !groups.has(identity))
              groups.set(identity, groups.size);
            cases.push([
              identity === null ? null : groups.get(identity)!,
              basis,
              group,
            ]);
            entries.push([
              h,
              k,
              arc,
              kind,
              offset,
              sourceIndex,
              status,
              basis,
              group,
              identity === null ? null : groups.get(identity),
            ]);
          }
        if (entries.length) {
          tally.parts++;
          ids.set(id, tally);
          lines.push(
            JSON.stringify({ view, output: i, part: j, id, recipe, entries }) +
              "\n",
          );
        }
      }
    }
  }
  assert.equal(lines.length, summary.parts);
  assert.equal(
    Object.values(counts).reduce((a, b) => a + b, 0),
    summary.refs,
  );
  assert.deepEqual([...ids.keys()].sort(), Object.keys(summary.byId).sort());
  for (const [id, t] of ids)
    assert.deepEqual([t.dry, t.wet, t.mixed], summary.byId[id]);
  const queue = coastalQueue([...groups.keys()], cases);
  writeFileSync(
    docs + "coastal-queue.csv",
    [
      "polity,source_rows,first,last,occurrences,distinct_keys,coast_cut,ocean_mask,near_shore,shared,search_sectors,status",
      ...queue,
    ].join("\n") + "\n",
  );
  const investigation = [...groups.keys()].join("\n") + "\n";
  writeFileSync(dir + "investigation.jsonl", investigation);
  const payload = lines.join("");
  writeFileSync(dir + "coast-review.jsonl", payload);
  writeFileSync(
    docs + "coast-review.json",
    await format(
      JSON.stringify({
        runs: summary.runs,
        ledger: digest(payload),
        counts,
        holds,
        investigations: groups.size,
        investigation: digest(investigation),
        ids: Object.fromEntries(ids),
      }),
      { parser: "json" },
    ),
  );
  console.log(lines.length, ids.size, counts);
}
