import { strict as assert } from "node:assert";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { europeCEContacts } from "./europe-ce-camera.ts";

import { masks } from "./europe-ce-masks.ts";
const root = "coverage/boundaries/1-europe/screens/";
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
  const expected = europeCEContacts.flatMap(([y, x]) =>
    [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08].join()),
  );
  assert(paired);
  const active = masks(start);
  assert.equal(
    active.length,
    9 +
      Number(start <= 475) +
      6 * Number(start <= 438) +
      Number(start >= 443 && start <= 450),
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
assert.equal(contacts.length, 82 * europeCEContacts.length * 3);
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
  "docs/review/boundaries/europe-ce-pixels.json",
  JSON.stringify(report) + "\n",
);
