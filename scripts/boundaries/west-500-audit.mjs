import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import console from "node:console";
import levant from "../../data-src/levant-islands.json" with { type: "json" };
import anatolia from "../../data-src/anatolian-peninsula.json" with { type: "json" };
const docs = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  key = "2-west-asia";
function read(f, h) {
  const raw = fs.readFileSync(f + ".json");
  if (h) assert.equal(createHash("sha256").update(raw).digest("hex"), h);
  return JSON.parse(raw);
}
const stored = fs.existsSync(docs + "pre-west-500/" + key + ".json");
const prefix = stored ? "pre-west-500/" : "",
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
const table = [
  "v,year,oldFlags,newFlags,islands,mainlandWindows,mainlandGain,heldWindows",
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
    rules = levant.rules.filter((q) => q.start <= t && q.end >= t);
  const active = anatolia.rules.some((q) => q.start <= t && q.end >= t);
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
        X >= 51 &&
        X < 64 &&
        Y >= 71 &&
        Y <= 80 &&
        d > 0 &&
        y.ids.includes("Q12544"),
      JSON.stringify({ v: r.v, id, d }),
    );
    count++;
    gain += d;
    if (y.exposed > 0.001) residual++;
  }
  assert.equal(n, rules.length);
  assert.equal(count, active ? 25 : 0);
  assert(Math.abs(gain - (active ? 5375.6200162857995 : 0)) < 0.001);
  const o = a.observations[j].exposures,
    c = b.observations[k].exposures;
  assert(c < o);
  table.push([r.v, t, o, c, n, count, gain, residual].join());
  flags += c;
  prior += o;
  isles += n;
  main += Number(active);
}
assert.equal(main, 87);
assert.equal(isles, 657);
console.log({ main, isles, prior, flags });
fs.writeFileSync(docs + "west-500-audit.csv", table.join("\n") + "\n");
