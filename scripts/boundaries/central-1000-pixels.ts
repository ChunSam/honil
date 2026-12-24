import { format } from "prettier";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { toPolities } from "../../src/data/loader.ts";
import { centralContacts } from "./central-ce-camera.ts";
const root = "coverage/boundaries/3-central-north-asia/screens/";
const folder = root + hash(readFileSync(root + "index.json")) + "/";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const tver = toPolities(get("public/data/base/1482.topojson")).find(
  (f) => f.properties.row === 7213,
)!.geometry;
assert.equal(tver.type, "Polygon");
let samples = 0,
  countries = 0;
const outside: number[][] = [],
  contacts = [],
  changed = [];
for (const { v, start, changed: paired, frames, digest } of get(
  root + "index.json",
)) {
  const plan = get(root + v + ".json", digest);
  for (const p of plan.components) samples += p.samples;
  countries += plan.countries.length;
  const expected = centralContacts(start).flatMap(([y, x]) =>
    [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08].join()),
  );
  const seen = [];
  for (const [i, f] of frames.entries()) {
    if (paired) await pace();
    const path = (mode: string) => folder + v + "-" + mode + "-" + i + ".jpg";
    const n: number = paired
      ? islandPixels(
          readFileSync(path("old")),
          readFileSync(path("new")),
          v,
          f,
          outside,
          [{ ring: tver.coordinates[0] }],
        )
      : 0;
    if (n) changed.push([v, i, n]);
    if (expected.includes(f.join())) {
      seen.push(f.join());
      contacts.push([v, i, n]);
    }
  }
  assert.deepEqual(seen.sort(), expected.sort());
}
assert.equal(contacts.length, (69 * 4 + 30 * 2 + 15 * 2 + 3) * 3);
const report = { samples, countries, contacts, changed, outside };
console.log(
  samples,
  countries,
  contacts.length,
  changed.length,
  outside.length,
  changed.slice(-4),
);
writeFileSync(
  "docs/review/boundaries/central-1000-pixels.json",
  await format(JSON.stringify(report), { parser: "json" }),
);
