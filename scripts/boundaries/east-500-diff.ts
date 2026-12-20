import { checkMainland } from "./dongshan-mainland.ts";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const docs = "docs/review/boundaries/",
  root = "coverage/boundaries/";
const read = (file: string, digest?: string) => {
  const raw = readFileSync(file, "utf8");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  return JSON.parse(raw);
};
const batches = [
  ["zhoushan", "pre-east-500", "medieval", 97],
  ["jeju", "pre-jeju", "jeju", 89],
  ["southern", "pre-southern", "southern", 188],
  ["japan", "pre-japan", "japan", 179],
  ["archipelago", "pre-archipelago", "archipelago", 366],
  ["offshore", "pre-offshore", "offshore", 322],
  ["korean", "pre-korean", "korean", 140],
  ["goryeo", "pre-goryeo", "goryeo", 12],
] as const;
const batch = process.argv[2]?.replace(/^--/, "") ?? "zhoushan";
const pos = batches.findIndex(([name]) => name === batch);
assert(pos >= 0);
const [, pre, file, count] = batches[pos];
const baseline = pre + "/",
  after = pos + 1 < batches.length ? batches[pos + 1][1] + "/" : "";
const old = read(docs + baseline + "2-east-asia.json"),
  current = read(docs + after + "2-east-asia.json");
const draft = read(docs + batch + "-medieval-draft.json"),
  approved = read("data-src/" + file + "-islands.json");
let neighbor = 0,
  mainland = 0,
  lantauMainland = 0;
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = true;
}
assert.deepEqual(approved, draft);
for (const k of ["expected", "research", "byId", "catalog"])
  assert.deepEqual(old[k], current[k]);
const dir = root + after + "2-east-asia/",
  archive = root + baseline + "2-east-asia/";
const states = read(dir + "states.json", current.ledger),
  before = read(archive + "states.json", old.ledger);
const { windows, edges } = read(dir + "catalog.json", current.catalog);
let previous = 0,
  next = 0,
  changed = 0;

let maxDrift = 0;
function compare(a: unknown, b: unknown) {
  if (a === b) return;
  if (Array.isArray(a) && Array.isArray(b)) {
    assert.equal(a.length, b.length);
    for (let i = 0; i < a.length; i++) compare(a[i], b[i]);
    return;
  }
  assert(
    typeof a === "number" &&
      typeof b === "number" &&
      !Number.isInteger(a) &&
      !Number.isInteger(b),
  );
  maxDrift = Math.max(maxDrift, Math.abs(a - b));
  assert(maxDrift < 1e-8, String(maxDrift));
}
const deltas = new Map<string, number>();
assert.equal(states.length, before.length);
for (const [i, { observation, dates }] of states.entries()) {
  const { observation: prior, ...rest } = before[i];

  const a = read(archive + prior + ".json", old.observations[prior].digest),
    b = read(
      dir + observation + ".json",
      current.observations[observation].digest,
    );
  assert.equal(a.results.length, windows.length);
  assert.equal(b.results.length, windows.length);
  previous += old.observations[prior].exposures;
  next += current.observations[observation].exposures;
  const expected = approved.rules.filter(
    (r: { start: number; end: number }) =>
      r.start <= dates[0] && dates[1] <= r.end,
  );
  type Feature = [number, number, string];
  const features: Feature[] = rest.features.slice();
  const added = expected.filter((r: { parts: Record<string, number> }) =>
    Object.values(r.parts).every((n) => n === -1),
  );
  if (added.length) {
    const owner = added[0].owner;
    assert(added.every((r: { owner: string }) => r.owner === owner));
    const last = features.map((f) => f[2]).lastIndexOf(owner);
    assert(last >= 0);
    const [row, part] = features[last];
    features.splice(
      last + 1,
      0,
      ...added.map((_: unknown, n: number): Feature => [
        row,
        part + n + 1,
        owner,
      ]),
    );
    // New components shift later feature indices in the shore hit list.
    for (const [, runs] of a.changes)
      for (const [, , hits] of runs)
        for (let j = 0; j < hits.length; j++)
          if (hits[j] > last) hits[j] += added.length;
  }
  assert.deepEqual({ ...rest, features, observation }, states[i]);
  assert.deepEqual(
    b.names,
    features.map((f) => f[2]),
  );
  const away = ([id]: number[]) =>
    !expected.some((r: { index: number }) => r.index === edges[id][0]);
  for (const key of ["changes", "continuous"])
    compare(a[key].filter(away), b[key].filter(away));
  for (const [j, [k]] of windows.entries()) {
    const x = a.results[j],
      y = b.results[j];
    const match = expected.find(
      (r: { index: number }) => String(r.index) === k,
    );
    if (
      batch === "southern" &&
      k === "4,234,47" &&
      expected.some((r: { index: number }) => r.index === 1438) &&
      JSON.stringify(x) !== JSON.stringify(y)
    ) {
      checkMainland(x, y);
      mainland++;
      continue;
    }
    if (
      batch === "southern" &&
      k === "4,227,44" &&
      expected.some((r: { index: number }) => r.index === 1371) &&
      JSON.stringify(x) !== JSON.stringify(y)
    ) {
      // Re-clipping reduces an existing near-zero water residual here.
      assert(
        y.screen.water >= 0 &&
          y.screen.water <= x.screen.water &&
          x.screen.water < 1e-12,
      );
      checkMainland(x, {
        ...y,
        screen: { ...y.screen, water: x.screen.water },
      });
      lantauMainland++;
      continue;
    }
    // korean-neighbors.mjs and kyushu-neighbor.mjs independently verify
    // that the symmetric difference never touches these nearby islands.
    const koreanNeighbor =
      batch === "korean" &&
      expected.length > 0 &&
      (k === "2978" || k === "5868") &&
      JSON.stringify(x) !== JSON.stringify(y);
    const japaneseNeighbor =
      batch === "japan" &&
      k === "5598" &&
      expected.some((r: { index: number }) => r.index === 15);
    if (koreanNeighbor || japaneseNeighbor) {
      const split = ({
        filled,
        unfilled,
        coast,
        maximum,
        exposed,
        screen: { dry, water, ...screen },
        ...rest
      }: typeof x) => ({
        exact: { ...rest, screen },
        metrics: [filled, unfilled, coast, maximum, exposed, dry, water],
      });
      const oldSample = split(x),
        newSample = split(y);
      assert.deepEqual(oldSample.exact, newSample.exact);
      if (japaneseNeighbor)
        assert(y.screen.water === 0 && x.screen.water < 1e-12);
      for (const [i, n] of oldSample.metrics.entries())
        assert(
          Math.abs(n - newSample.metrics[i]) < (koreanNeighbor ? 1e-11 : 3e-12),
        );
      neighbor++;
      continue;
    }
    if (!match) {
      if (JSON.stringify(x) !== JSON.stringify(y))
        deltas.set(k, (deltas.get(k) ?? 0) + 1);
      continue;
    }
    assert(y.unfilled < 1e-6 && x.unfilled > 0.01 && y.duplicate === 0);
    assert.deepEqual(y.ids, [match.owner]);
    if (added.length) {
      assert.equal(x.filled, 0);
      assert.deepEqual(x.ids, []);
      assert.equal(y.exposed, 0);
    }
    changed++;
  }
}
console.log({
  previous,
  next,
  changed,
  maxDrift,
  mainland,
  lantauMainland,
  neighbor,
  deltas,
});
assert.equal(changed, count);
assert.equal(deltas.size, 0);
if (batch === "japan") assert.equal(neighbor, 57);
