import { strict as assert } from "node:assert";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { africaCEContacts } from "./africa-ce-camera.ts";

import maltese from "../../data-src/maltese-islands.json" with { type: "json" };
import tunisian from "../../data-src/tunisian-islands.json" with { type: "json" };
const root = "coverage/boundaries/1-africa/screens/";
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
  const expected = africaCEContacts.flatMap(([y, x]) =>
    [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08].join()),
  );
  assert.equal(paired, start < 395);
  const active = paired ? [...maltese.rules, ...tunisian.rules] : [];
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
    if (n) changed.push([v, i, n]);
    if (expected.includes(f.join())) {
      seen.push(f.join());
      contacts.push([v, i, n]);
    }
  }
  assert.deepEqual(seen.sort(), expected.sort());
}
assert.equal(contacts.length, 82 * africaCEContacts.length * 3);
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
  "docs/review/boundaries/africa-ce-pixels.json",
  JSON.stringify(report) + "\n",
);
