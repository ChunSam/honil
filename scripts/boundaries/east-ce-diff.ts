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
const dongshan = process.argv.includes("--dongshan");
const old = read(
    docs +
      (dongshan ? "pre-dongshan/1-east-asia.json" : "pre-east-ce/coast.json"),
  ),
  current = read(
    docs + (dongshan ? "1-east-asia.json" : "pre-theory/1-east-asia.json"),
  );
const draft = read(
    docs +
      (dongshan
        ? "pre-dongshan/draft.json"
        : "pre-east-ce/combined-draft.json"),
  ),
  approved = read(
    dongshan
      ? "data-src/dongshan-islands.json"
      : "data-src/east-asia-islands.json",
  );
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = true;
}
assert.deepEqual(approved, draft);
for (const k of ["expected", "research", "byId", "catalog"])
  assert.deepEqual(old[k], current[k]);
const dir = root + (dongshan ? "1-east-asia/" : "pre-theory/1-east-asia/"),
  archive =
    root + (dongshan ? "pre-dongshan/1-east-asia/" : "ce1-before/1-east-asia/");
const states = read(dir + "states.json", current.ledger),
  before = read(archive + "states.json", old.ledger);
const { windows } = read(dir + "catalog.json", current.catalog);
let previous = 0,
  next = 0,
  changed = 0;
let mainland = 0;
const deltas = new Map<string, number>();
assert.equal(states.length, before.length);
for (const [i, { observation, dates }] of states.entries()) {
  const { observation: prior, ...rest } = before[i];
  assert.deepEqual({ ...rest, observation }, states[i]);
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
  for (const [j, [k]] of windows.entries()) {
    const x = a.results[j],
      y = b.results[j];
    const match = expected.find(
      (r: { index: number }) => String(r.index) === k,
    );
    if (
      dongshan &&
      expected.length === 1 &&
      k === "4,234,47" &&
      JSON.stringify(x) !== JSON.stringify(y)
    ) {
      checkMainland(x, y);
      mainland++;
      continue;
    }
    if (!match) {
      if (JSON.stringify(x) !== JSON.stringify(y))
        deltas.set(k, (deltas.get(k) ?? 0) + 1);
      continue;
    }
    assert(y.unfilled < 1e-6 && x.unfilled > 0.01 && y.duplicate === 0);
    assert.deepEqual(y.ids, [match.owner]);
    changed++;
  }
}
console.log({ previous, next, changed, mainland, deltas });
assert.equal(changed, dongshan ? 72 : 173);
assert.equal(deltas.size, 0);
