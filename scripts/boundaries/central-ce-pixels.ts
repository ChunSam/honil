import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { toPolities } from "../../src/data/loader.ts";
import { centralContacts } from "./central-ce-camera.ts";
import rules from "../../data-src/display-omissions.json" with { type: "json" };
const root = "coverage/boundaries/1-central-north-asia/screens/";
const folder = root + hash(readFileSync(root + "index.json")) + "/";
const altai = rules.find((r) => r.id === "later-yan-altai-387")!;
assert(altai.vertices);
const roman = toPolities(get("public/data/base/451.topojson")).find(
  (f) => f.properties.row === 1681,
)!.geometry;
assert.equal(roman.type, "MultiPolygon");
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
    const path = (mode: string) => folder + v + "-" + mode + "-" + i + ".jpg";
    const n: number = paired
      ? islandPixels(
          readFileSync(path("old")),
          readFileSync(path("new")),
          v,
          f,
          outside,
          [{ ring: v === 174 ? roman.coordinates[6][0] : altai.vertices }],
        )
      : 0;
    if (n) changed.push([v, i, n]);
    if (expected.includes(f.join())) {
      seen.push(f.join());
      contacts.push([v, i, n]);
      if (v >= 156 && v <= 165) assert(n > 0);
    }
  }
  assert.deepEqual(seen.sort(), expected.sort());
}
assert.equal(contacts.length, 57);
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
  "docs/review/boundaries/central-ce-pixels.json",
  JSON.stringify(report) + "\n",
);
