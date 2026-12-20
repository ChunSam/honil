import { centralContacts } from "./central-ce-camera.ts";
import console from "node:console";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { docs, root, get } from "./regional-views.ts";
const dir = root + "3-central-north-asia/screens/";
const report = get(docs + "3-central-north-asia-views.json");
const views = get(dir + "index.json", report.index);
const years = get(dir + "years.json", report.years);
const comparisons = get(dir + "comparisons.json", report.comparisons);
const countries = get(dir + "countries.json", report.countries);
const index = new Map(
  comparisons.map(([v, i, a, b, delta, inside]) => [
    [v, i].join(),
    [a !== b, delta, inside],
  ]),
);
assert.equal(
  index.size,
  views.reduce((sum, r) => sum + r.frames.length, 0),
);
assert.deepEqual(
  views.filter((r) => r.changed).map((r) => r.v),
  [358],
);
const table = [
  "state,start,end,owner,parts,cameras,changedHashes,above40,interior,stripFlags",
];
for (const { v, start, end, changed } of views) {
  const plan = get(dir + v + ".json", views.find((t) => t.v === v).digest);
  for (const [owner] of plan.countries) {
    const parts = countries.filter((r) => r[0] === v && r[1] === owner);
    const ids = new Set(parts.flatMap((r) => [r[4], r[5], ...r[6], ...r[7]]));
    const flags = new Set(parts.flatMap((r) => r[8]));
    const values = [...ids].map((i) => index.get([v, i].join()));
    const totals = [0, 1, 2].map((k) => values.filter((r) => r[k]).length);
    if (!changed) assert.equal(totals[0], 0);
    table.push(
      [
        v,
        start,
        end,
        owner,
        parts.length,
        ids.size,
        ...totals,
        flags.size,
      ].join(),
    );
  }
}
writeFileSync(docs + "central-1000-countries.csv", table.join("\n") + "\n");
console.log(
  years.length,
  table.length - 1,
  comparisons.filter((r) => r[2] !== r[3]).length,
  comparisons.filter((r) => r[4]).length,
  comparisons.filter((r) => r[5]).length,
);
assert.deepEqual(
  new Set(countries.map((c) => c[1])),
  new Set(Object.keys(get(docs + "3-central-north-asia.json").byId)),
);
for (const { start, frames } of views) {
  for (const [y, x] of centralContacts(start))
    for (const dx of [-0.7, 0, 0.7])
      assert(frames.some(([a, b, c]) => a === y && b === x + dx && c === 0.08));
}
