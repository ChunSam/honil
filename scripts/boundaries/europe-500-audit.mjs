import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import console from "node:console";
import islands from "../../data-src/medieval-europe-islands.json" with { type: "json" };
import italy from "../../data-src/medieval-italian-peninsula.json" with { type: "json" };
import iberia from "../../data-src/iberian-peninsula.json" with { type: "json" };
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const docs = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  key = "2-europe";
function read(f, h) {
  const raw = fs.readFileSync(f + ".json");
  if (h) assert.equal(createHash("sha256").update(raw).digest("hex"), h);
  return JSON.parse(raw);
}
const stored = fs.existsSync(root + "pre-europe-500/" + key + "/states.json");
const prefix = stored ? "pre-europe-500/" : "",
  suffix = stored ? "" : "-replay";
function load(name) {
  const { observations, sequence, ...base } = read(docs + name);
  const path = root + name + "/";
  const states = read(path + "states", base.ledger);
  assert.deepEqual(
    sequence,
    states.map((s) => [s.v, s.observation]),
  );
  const { windows } = read(path + "catalog", base.catalog);
  const cache = new Map();
  const get = (i) => {
    if (!cache.has(i))
      cache.set(i, read(path + i, observations[i].digest).results);
    return cache.get(i);
  };
  return { base, windows, states, observations, get };
}
const a = load(prefix + key),
  b = load(key + suffix);
for (const k of [
  "expected",
  "research",
  "byId",
  "catalog",
  "tiles",
  "edges",
  "windows",
  "states",
])
  assert.deepEqual(a.base[k], b.base[k]);
const cells = {
  ...read(docs + "europe-500-peninsula-cells"),
  ...read(docs + "europe-500-iberia-cells"),
};
const keys = new Set(a.windows.map(([key]) => key));
const table = [
  "v,year,oldFlags,newFlags,islands,mainlandWindows,mainlandGain,heldWindows,interiorGain",
];
let flags = 0,
  prior = 0,
  main = 0,
  isles = 0;
for (const [i, r] of a.states.entries()) {
  const { observation: j, ...left } = r,
    { observation: k, ...right } = b.states[i];
  assert.deepEqual(left, right);
  const old = a.get(j),
    now = b.get(k);
  const t = r.dates[0],
    rules = islands.rules.filter((q) => q.start <= t && q.end >= t);
  await pace();
  const active = [...italy.rules, ...iberia.rules].find(
    (q) => q.start <= t && q.end >= t,
  );
  const spain = active?.id.startsWith("valencia");
  const readGain = (kind) =>
    fs
      .readFileSync(docs + "europe-500-" + kind + ".csv", "utf8")
      .trim()
      .split("\n")
      .slice(1)
      .map((s) => s.split(","))
      .filter((x) => Number(x[0]) === r.v);
  const expected = readGain(spain ? "iberia" : "peninsula");
  assert.equal(expected.length, Number(!!active));
  let interior = 0;
  const amounts = new Map();
  for (const [id, [size, onCoast]] of Object.entries(cells[r.v] ?? {})) {
    assert.equal(keys.has(id), onCoast);
    if (onCoast) amounts.set(id, size);
    else interior += size;
  }
  let n = 0,
    gain = 0,
    count = 0,
    residual = 0;
  assert.equal(b.observations[k].counts.overlap, 0);
  for (const [u, [id]] of a.windows.entries()) {
    const x = old[u],
      y = now[u],
      d = x.unfilled - y.unfilled;
    assert.equal(x.land, y.land);
    assert(y.duplicate < 0.001);
    const rule = rules.find((q) => String(q.index) === id);
    if (rule) {
      assert(y.unfilled < 1e-7 && d > 0 && y.ids.includes(rule.owner), id);
      n++;
      continue;
    }
    if (Math.abs(d) <= 1e-7) continue;
    const [p, X, Y] = id.split(",").map(Number);
    assert(
      active &&
        p === 4 &&
        (spain
          ? X >= -7 && X < 2 && Y >= 71 && Y <= 81
          : X >= 18 && X <= 37 && Y >= 75 && Y < 88) &&
        d > 0 &&
        y.ids.includes(active.owner),
      JSON.stringify({ v: r.v, id, d }),
    );
    assert(
      Math.abs(amounts.get(id) - d) < 0.001,
      JSON.stringify([r.v, id, d, amounts.get(id)]),
    );
    amounts.delete(id);
    count++;
    gain += d;
    if (y.exposed > 0.001) residual++;
  }
  assert.equal(amounts.size, 0);
  assert.equal(n, rules.length);
  assert.equal(count > 0, !!active);
  assert(
    Math.abs(gain + interior - (active ? Number(expected[0][7]) : 0)) < 0.01,
    JSON.stringify({ v: r.v, gain, expected }),
  );
  const o = a.observations[j].exposures,
    c = b.observations[k].exposures;
  assert(c <= o);
  table.push([r.v, t, o, c, n, count, gain, residual, interior].join());
  flags += c;
  prior += o;
  isles += n;
  main += Number(!!active);
}
assert.equal(main, 27);
assert.equal(isles, 611);
console.log({ main, isles, prior, flags });
fs.writeFileSync(docs + "europe-500-audit.csv", table.join("\n") + "\n");
