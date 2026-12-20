import { strict as assert } from "node:assert";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { westContacts } from "./west-ce-camera.ts";
import aegean from "../../data-src/aegean-islands.json" with { type: "json" };
import med from "../../data-src/mediterranean-islands.json" with { type: "json" };
const root = "coverage/boundaries/1-west-asia/screens/";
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
  const expected = westContacts.flatMap(([y, x]) =>
    [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08].join()),
  );
  assert(paired);
  const active = [...med.rules, ...aegean.rules].filter(
    (r) => r.reviewed && start >= r.start && start <= r.end,
  );
  assert.equal(active.length, 7);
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
      readFileSync(path("old")),
      readFileSync(path("new")),
      v,
      f,
      outside,
      active,
    );
    if (n) changed.push([v, i, n]);
    if (expected.includes(f.join())) {
      seen.push(f.join());
      contacts.push([v, i, n]);
    }
  }
  assert.deepEqual(seen.sort(), expected.sort());
}
assert.equal(contacts.length, 82 * westContacts.length * 3);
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
  "docs/review/boundaries/west-ce-pixels.json",
  JSON.stringify(report) + "\n",
);
