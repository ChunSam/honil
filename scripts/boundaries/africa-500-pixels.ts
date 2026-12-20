import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import { strict as assert } from "node:assert";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { africa500Contacts } from "./africa-500-camera.ts";

import maltese from "../../data-src/byzantine-maltese-islands.json" with { type: "json" };
import tunisian from "../../data-src/byzantine-djerba-islands.json" with { type: "json" };
const root = "coverage/boundaries/2-africa-replay/screens/";
const folder = root + hash(readFileSync(root + "index.json")) + "/";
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
  const expected = africa500Contacts.flatMap(([y, x]) =>
    [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08].join()),
  );
  assert.equal(paired, start >= 536 && start <= 869);
  const active = [...maltese.rules, ...tunisian.rules].filter(
    (r) => r.start <= start && r.end >= start,
  );
  const seen = [];
  for (const [i, f] of frames.entries()) {
    const path = (mode: string) => folder + v + "-" + mode + "-" + i + ".jpg";
    if (process.argv.includes("--follow")) {
      const deadline = Date.now() + 300000;
      while (!existsSync(path("new"))) {
        assert(Date.now() < deadline, path("new"));
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
    const n = islandPixels(
      readFileSync(path(paired ? "old" : "new")),
      readFileSync(path("new")),
      v,
      f,
      outside,
      active,
    );
    await pace();
    if (n) changed.push([v, i, n]);
    if (expected.includes(f.join())) {
      seen.push(f.join());
      contacts.push([v, i, n]);
    }
  }
  assert.deepEqual(seen.sort(), expected.sort());
}
assert.equal(contacts.length, 105 * africa500Contacts.length * 3);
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
  "docs/review/boundaries/africa-500-pixels.json",
  JSON.stringify(report) + "\n",
);
