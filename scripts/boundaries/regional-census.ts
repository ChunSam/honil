import { auditBudget } from "./budget.ts";
import { batchArgs } from "./batch-args.ts";
const { name } = batchArgs(process.argv);
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { detailedLand } from "../build-land.ts";
import { bounds } from "../remaining/measure.ts";
import type { Polygon } from "polygon-clipping";
const docs = "docs/review/boundaries/",
  dir = "coverage/boundaries/" + name + "/";
const get = (name: string, digest?: string) => {
  const raw = readFileSync(name + ".json", "utf8");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  return JSON.parse(raw);
};
const report = get(docs + name + "-islands");
const coast = get(docs + name);
const states = get(dir + "states", coast.ledger);
const windows = get(dir + "catalog", coast.catalog).windows;
const observations = coast.observations.map(
  ({ digest }: { digest: string }, i: number) => get(dir + i, digest).results,
);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as Polygon[];
const all = get(dir + "islands", report.records);
const keys = new Set<number>(all.map((r: number[]) => r[1]));
const out = [
  "part,west,south,east,north,km2,empty,partial,full,owners,moreThanOne,firstPaint,lastPaint,largestPartialGap",
];
assert.equal(keys.size, report.physical);
assert.equal(all.length, keys.size * states.length);
const pace = auditBudget();
for (const key of [...keys].sort((a, b) => a - b)) {
  await pace();
  const w = windows.findIndex(([k]: string[]) => k === String(key));
  assert(w >= 0);
  const entries = all.filter((r: number[]) => r[1] === key);
  assert.deepEqual(
    entries.map((r: number[]) => r[0]),
    states.map((s: { v: number }) => s.v),
  );
  const owners = new Set<string>();
  let empty = 0,
    partial = 0,
    full = 0,
    multi = 0,
    max = 0;
  const dates: number[] = [];
  for (const [i, [, , status, ids, filled, size]] of entries.entries()) {
    assert.equal(size, entries[0][5]);
    if (status === "empty") {
      empty++;
      assert.equal(filled, 0);
      continue;
    }
    dates.push(...states[i].dates);
    if (status === "partial") {
      partial++;
      max = Math.max(max, observations[states[i].observation][w].unfilled);
    } else {
      assert.equal(status, "full-unverified");
      full++;
    }
    for (const id of ids) owners.add(id);
    if (ids.length > 1) multi++;
  }
  out.push(
    [
      key,
      ...bounds([land[key]]),
      entries[0][5],
      empty,
      partial,
      full,
      [...owners].join("|"),
      multi,
      dates.at(0),
      dates.at(-1),
      max,
    ].join(","),
  );
}
writeFileSync(docs + name + "-census.csv", out.join("\n") + "\n");
