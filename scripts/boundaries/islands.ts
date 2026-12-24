import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import type { Polygon } from "polygon-clipping";
import { area, bounds, overlaps, intersect } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
export function islandStatus(
  p: number,
  y: number,
  filled: number,
  land: number,
  ids: string[],
) {
  const approved =
    p === 1050
      ? y >= -212 && y <= -207
        ? "Q7183"
        : y >= -202 && y <= -1
          ? "Q7209"
          : null
      : p === 1371
        ? y >= -210 && y <= -207
          ? "Q7183"
          : y >= -204 && y <= -112
            ? "Q827040"
            : y >= -110 && y <= -1
              ? "Q7209"
              : null
        : null;
  assert(land > 0 && filled >= 0 && filled <= land + 0.001);
  if (approved) {
    assert.deepEqual(ids, [approved]);
    assert(Math.abs(filled - land) < 1e-6);
    return "approved";
  }
  if (!filled) {
    assert(!ids.length);
    return "no-record";
  }
  assert(ids.length > 0);
  return Math.abs(filled - land) < 1e-6 ? "inherited" : "partial";
}
export function assertTheory(choices: string[], ids: string[]) {
  const p = choices.includes("nangnang-peninsula"),
    l = choices.includes("nangnang-liaodong");
  assert(!(p && l));
  if (p || l) assert(!ids.includes("Q28405"));
  assert.equal(
    ids.filter((x) => x === "nangnang-peninsula-100").length,
    Number(p),
  );
  assert(!ids.includes("nangnang-liaodong-100"));
}
export function overlapArea(a: Polygon, b: Polygon) {
  return area(intersect([a], [b]));
}
export function sharedT(left: number[][], right: number[][]) {
  return left.slice(1).some(([x, y], i) => {
    const [a, b] = left[i],
      dx = a - x,
      dy = b - y,
      len = dx * dx + dy * dy;
    return right.slice(1).some(([u, v], j) => {
      const [m, n] = right[j],
        t = ((u - x) * dx + (v - y) * dy) / len;
      return (
        x === m &&
        y === n &&
        t > 0 &&
        t < 1 &&
        Math.hypot(x + t * dx - u, y + t * dy - v) < 1e-12
      );
    });
  });
}
function original() {
  const raw = read("data-raw/cliopatria/cliopatria.geojson");
  assert.equal(hash(raw), JSON.parse(read(docs + "inventory.json")).source);
  const data = JSON.parse(raw).features;
  const [a, b] = [52, 56].map((i) => data[i].geometry.coordinates);
  assert(sharedT(a[0], b[0]));
  assert.equal(overlapArea(a, b), 0);
}
const dir = "coverage/boundaries/",
  docs = "docs/review/boundaries/";
const read = (p: string) => readFileSync(p, "utf8"),
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
if (import.meta.main) {
  function checked(file: string, digest: string) {
    const s = read(dir + file + ".jsonl");
    assert.equal(hash(s), digest);
    return s
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));
  }
  original();
  const historical = read("docs/review/full-border-overlaps.csv");
  const known = historical.trim().split("\n").slice(1);
  assert.equal(known.length, 216);
  for (const line of known) {
    const fields = line.split(",");
    assert.equal(fields.length, 20);
    assert(fields[10].split("|").every((p) => Number.parseInt(p) > 0));
  }
  const front = JSON.parse(read(docs + "frontiers.json"));
  const inv = checked(
    "inventory",
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const patches = JSON.parse(read(docs + "patches.json"));
  const seen = new Set<string>(),
    ids = new Set<string>(),
    groups = new Set<string>();
  const details: string[] = [],
    counts = { "no-record": 0, partial: 0, inherited: 0, approved: 0 };
  const active = new Map<number, Set<number>>();
  const islands = new Map<number, Set<number>>();
  for (const { v, data } of checked("frontiers", front.ledger)) {
    const outputs = new Set<number>();
    active.set(v, outputs);
    for (const { addresses, decision } of data) {
      for (const [i] of addresses) {
        outputs.add(i);
        ids.add(inv[v].output[i][0]);
      }
      if (decision === "aggregate-review") {
        const pair = addresses.map(([i]: number[]) =>
          inv[v].output[i].slice(0, 3),
        );
        assert(pair.every(([id]: string[]) => id === "Q5349053"));
        groups.add(JSON.stringify([v, pair]));
      }
    }
  }
  const ledger = checked("patches", patches.ledger);
  for (const {
    view,
    p,
    ids: owners,
    land,
    filled,
    duplicate,
    source,
  } of ledger) {
    if (p === 4) continue;
    assert(duplicate < 1e-6);
    const key = [view, p].join();
    assert(!seen.has(key));
    seen.add(key);
    const set = islands.get(view) ?? new Set<number>();
    set.add(p);
    islands.set(view, set);
    const state = inv[view],
      status = islandStatus(p, state.start, filled, land, owners);
    assert.equal(status, islandStatus(p, state.end, filled, land, owners));
    counts[status]++;
    details.push(
      JSON.stringify({ view, p, owners, status, source, land, filled }),
    );
  }
  const atlas = JSON.parse(read("public/data/base/coast.json"));
  const overlays = runtimeOverlays(
    JSON.parse(read("public/data/overlay/east-asia.geojson")).features,
    false,
  );
  const before: number[] = [];
  const overlapsFound = [],
    suppressed = [],
    components = [],
    switches = [];
  let pairs = 0,
    views = 0;
  const physical = new Set(ledger.filter((r) => r.p !== 4).map((r) => r.p));
  assert.equal(physical.size, patches.polygons - 1);
  for (const [v, state] of inv.entries()) {
    if (state.start >= 0) continue;
    views++;
    assert.deepEqual(islands.get(v), physical);
    const base = toPolities(JSON.parse(read("public/data/base/" + state.file)));
    const compose = () =>
      shoreFit(
        displayBorders(
          mergeYear(base, overlays, state.start, new Set(state.choices)),
        ),
        (x, y) => isLand(atlas, x, y),
      );
    const fills = compose();
    if (state.inputs.some(([r]: number[]) => r === 52)) {
      const previous = mergeYear(
        base,
        overlays,
        state.start,
        new Set(state.choices),
      );
      const x = previous.findIndex((f) => f.properties.row === 52);
      const y = previous.findIndex((f) => f.properties.row === 56);
      assert(x >= 0 && y >= 0);
      const a = previous[x].geometry,
        b = previous[y].geometry;
      assert(a.type === "Polygon" && b.type === "Polygon");
      const originalKm = overlapArea(
        a.coordinates as Polygon,
        b.coordinates as Polygon,
      );
      assert(Math.abs(originalKm - 0.00013852840135553102) < 1e-10);
      before.push(originalKm);
      const old = shoreFit(
        displayBorders(
          previous.map((f, i) =>
            i !== x ? f : { ...f, properties: { ...f.properties, row: -1 } },
          ),
        ),
        (x, y) => isLand(atlas, x, y),
      );
      for (const [i, f] of fills.entries()) {
        if (i !== x) assert.deepEqual(f.geometry, old[i].geometry);
        else {
          const prev = old[i].geometry.coordinates[0],
            next = f.geometry.coordinates[0];
          assert.equal(next.length, prev.length + 1);
          assert.deepEqual(
            next.filter((p) => p.join() !== b.coordinates[0][27].join()),
            prev,
          );
          assert(next.some((p) => p.join() === b.coordinates[0][27].join()));
        }
      }
    }
    const output = fills.map((f) => f.properties.id);
    assert.deepEqual(
      output,
      state.output.map((o: string[]) => o[0]),
    );
    assertTheory(state.choices, output);
    if (state.choices.length) {
      const other = state.choices.includes("nangnang-peninsula")
        ? "nangnang-liaodong"
        : "nangnang-peninsula";
      const off = mergeYear(base, overlays, state.start, new Set([other]));
      assertTheory(
        [other],
        off.map((f) => f.properties.id),
      );
      assert.deepEqual(compose(), fills);
      switches.push(v);
    }
    for (const [row, id, refs, targets, members] of state.inputs)
      if (ids.has(id) && !refs.length) {
        assert(targets.length || members.length);
        suppressed.push([v, row, id, targets, members]);
      }
    const parts = fills.flatMap(({ geometry: g }, i) =>
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((p, j) => ({
        i,
        j,
        p: p as Polygon,
      })),
    );
    const local = active.get(v) ?? new Set<number>();
    for (const i of local) {
      const ps = parts.filter((a) => a.i === i);
      assert(ps.length);
      for (const { p, j } of ps) {
        const km = area([p]);
        assert(km > 0, [v, i, j].join());
        components.push([v, i, j, output[i], bounds(p), km, p.length - 1]);
      }
    }
    for (const [k, a] of parts.entries())
      for (const b of parts.slice(k + 1)) {
        if (
          !(local.has(a.i) || local.has(b.i)) ||
          !overlaps(bounds(a.p), bounds(b.p))
        )
          continue;
        pairs++;
        const km = overlapArea(a.p, b.p);
        if (km > 0)
          overlapsFound.push([
            v,
            a.i,
            a.j,
            b.i,
            b.j,
            output[a.i],
            output[b.i],
            km,
          ]);
      }
  }
  assert.equal(before.length, 1);
  assert.deepEqual(overlapsFound, []);
  const data = details.join("\n") + "\n";
  writeFileSync(dir + "islands.jsonl", data);
  const pieces = JSON.stringify(components);
  writeFileSync(dir + "components.json", pieces);
  const out = {
    before,
    known: hash(historical),
    frontiers: front.ledger,
    patches: patches.ledger,
    ledger: hash(data),
    views,
    physical: physical.size,
    counts,
    pairs,
    overlapsFound,
    components: components.length,
    componentDigest: hash(pieces),
    switches,
    groups: [...groups].map((l) => JSON.parse(l)),
    suppressed,
  };
  writeFileSync(
    docs + "islands.json",
    await format(JSON.stringify(out), { parser: "json" }),
  );
  console.log(
    counts,
    pairs,
    components.length,
    overlapsFound.length,
    overlapsFound.slice(0, 3),
  );
}
