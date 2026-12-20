import console from "node:console";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { docs, root, get } from "./regional-views.ts";
const dir = root + "2-north-america-caribbean/screens/";
const report = get(docs + "2-north-america-caribbean-views.json");
const views = get(dir + "index.json", report.index);
import { america500Contacts } from "./america-500-camera.ts";
for (const view of views)
  assert.deepEqual(
    view.frames.slice(-3 * america500Contacts.length),
    america500Contacts.flatMap(([y, x]) =>
      [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08]),
    ),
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
writeFileSync(docs + "america-500-countries.csv", table.join("\n") + "\n");
console.log(
  years.length,
  table.length - 1,
  comparisons.filter((r) => r[2] !== r[3]).length,
  comparisons.filter((r) => r[4]).length,
  comparisons.filter((r) => r[5]).length,
);
