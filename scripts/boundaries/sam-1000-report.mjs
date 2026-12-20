import console from "node:console";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { docs, root, get } from "./regional-views.ts";
const dir = root + "3-south-america/screens/";
const report = get(docs + "3-south-america-views.json");
const views = get(dir + "index.json", report.index);
import { sam1000Contacts } from "./sam-1000-camera.ts";
for (const view of views)
  assert.deepEqual(
    view.frames.slice(-3 * sam1000Contacts.length),
    sam1000Contacts.flatMap(([y, x]) =>
      [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08]),
    ),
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
writeFileSync(docs + "sam-1000-countries.csv", table.join("\n") + "\n");
console.log(
  years.length,
  table.length - 1,
  comparisons.filter((r) => r[2] !== r[3]).length,
  comparisons.filter((r) => r[4]).length,
  comparisons.filter((r) => r[5]).length,
);
import { copyFileSync } from "node:fs";
for (const [v, k] of [
  [317, 7],
  [339, 8],
  [357, 9],
  [357, 10],
  [357, 14],
  [361, 6],
  [361, 15],
  [350, 16],
]) {
  const view = views.find((t) => t.v === v);
  for (const dx of k === 6 ? [-1, 0, 1] : [0]) {
    const i = view.frames.length - 3 * sam1000Contacts.length + 3 * k + 1 + dx;
    const file = v + "-new-" + i + ".jpg";
    copyFileSync(dir + report.index + "/" + file, docs + "sam-1000-" + file);
  }
}
