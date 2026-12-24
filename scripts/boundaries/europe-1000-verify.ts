import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { get, hash, root } from "./regional-views.ts";
import { europe1000Contacts } from "./europe-1000-camera.ts";
import arch from "../../data-src/europe-1000-islands.json" with { type: "json" };
import pockets from "../../data-src/coastal-pockets.json" with { type: "json" };
import measures from "../../docs/review/boundaries/europe-1000-measures.json" with { type: "json" };

import { islandPixels } from "./island-pixels.ts";
const out = root + "3-europe/screens/";
const index = hash(readFileSync(out + "index.json"));
const outside: number[][] = [],
  contacts = [],
  changed = [];
let samples = 0,
  countries = 0;
for (const { v, start, digest, frames, changed: paired } of get(
  out + "index.json",
)) {
  const p = get(out + v + ".json", digest);
  countries += p.countries.length;
  for (const part of p.components) samples += part.samples;
  if (!paired) continue;
  const active = [
    ...arch.rules.map((r) => ({
      ...r,
      ring: arch.masks[String(r.index) as keyof typeof arch.masks],
    })),
    ...pockets.rules.flatMap((r) =>
      r.hashes.map((h) => ({
        ...r,
        ring: pockets.masks[h as keyof typeof pockets.masks][0],
      })),
    ),
  ].filter((r) => r.start <= start && r.end >= start);
  const regions: { ring: number[][] }[] = [...active];
  for (const m of measures)
    if (m[0] === v) {
      const [w, s, e, n] = m[9] as number[];
      regions.push({
        ring: [
          [w, s],
          [w, n],
          [e, s],
          [e, n],
        ],
      });
    }
  const deltas: number[] = [];
  const pace = auditBudget();
  for (const [i, f] of frames.entries()) {
    await pace();
    const path = (m: string) =>
      out + index + "/" + v + "-" + m + "-" + i + ".jpg";
    const deadline = Date.now() + 300000;
    while (!existsSync(path("new")) && process.argv.includes("--follow")) {
      assert(Date.now() < deadline);
      await new Promise((r) => setTimeout(r, 500));
    }
    const delta = islandPixels(
      readFileSync(path("old")),
      readFileSync(path("new")),
      v,
      f,
      outside,
      regions,
    );
    if (delta) changed.push([v, i, delta]);
    deltas.push(delta);
  }
  for (const [lat, lon] of europe1000Contacts) {
    const views = [-0.7, 0, 0.7].map((dx) => {
      const i = frames.findIndex(
        ([y, x, h]: number[]) => y === lat && x === lon + dx && h === 0.08,
      );
      assert(i >= 0);
      return [i, deltas[i]];
    });
    contacts.push([v, lat, lon, views]);
  }
  console.log(v, changed.length, outside.length);
}
assert.equal(contacts.length, 69 * europe1000Contacts.length);
writeFileSync(
  out + "pixels.json",
  JSON.stringify({ index, samples, countries, contacts, changed, outside }),
);
console.log(
  samples,
  countries,
  contacts.length,
  changed.length,
  outside.length,
);
