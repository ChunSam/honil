import console from "node:console";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { docs, root, get } from "./regional-views.ts";
const dir = root + "3-polar-remote/screens/";
const report = get(docs + "3-polar-remote-views.json");
const views = get(dir + "index.json", report.index);
import { polarContacts } from "./polar-1000-camera.ts";
const contacts = (v) => (v < 332 ? polarContacts.slice(0, 1) : polarContacts);
for (const view of views) {
  for (const [y, x] of contacts(view.v))
    for (const dx of [-0.7, 0, 0.7])
      assert(view.frames.some((f) => f.join() === [y, x + dx, 0.08].join()));
}
assert.equal(report.report.filter((r) => r.parts > 0).length, 30);
assert.equal(
  report.report.reduce((n, r) => n + r.exposures, 0),
  1688,
);
assert.deepEqual(
  views.map((v) => v.v),
  Array.from({ length: 69 }, (_, i) => 293 + i),
);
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
assert(views.every((r) => !r.changed));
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
writeFileSync(docs + "polar-1000-countries.csv", table.join("\n") + "\n");
console.log(
  years.length,
  table.length - 1,
  comparisons.filter((r) => r[2] !== r[3]).length,
  comparisons.filter((r) => r[4]).length,
  comparisons.filter((r) => r[5]).length,
);
import { copyFileSync } from "node:fs";
for (const [v, k] of [
  [293, 0],
  [332, 1],
  [350, 1],
  [351, 1],
  [352, 1],
  [351, 3],
  [356, 4],
  [357, 4],
  [361, 5],
  [361, 6],
  [361, 7],
]) {
  const view = views.find((t) => t.v === v);
  const [y, x] = polarContacts[k];
  for (const dx of k === 1 && v === 351 ? [-0.7, 0, 0.7] : [0]) {
    const i = view.frames.findIndex(
      (f) => f.join() === [y, x + dx, 0.08].join(),
    );
    assert(i >= 0);
    const file = v + "-new-" + i + ".jpg";
    copyFileSync(dir + report.index + "/" + file, docs + "polar-1000-" + file);
  }
}
