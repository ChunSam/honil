import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { get, hash, root } from "./regional-views.ts";
import { maritimeContacts } from "./sea-1000-camera.ts";
import { detailedLand } from "../build-land.ts";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const rules = get("data-src/maritime-islands.json").rules;
const applications = readFileSync(
  "docs/review/boundaries/sea-1000-applications.csv",
  "utf8",
)
  .trim()
  .split("\n")
  .slice(1)
  .map((row) => row.split(","));
import { islandPixels } from "./island-pixels.ts";
const out = root + "3-southeast-asia/screens/";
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
  const active = applications
    .filter((a) => +a[0] === v)
    .map((a) => {
      const r = rules.find((r: { id: string }) => r.id === a[3]);
      assert(
        r?.reviewed && r.start <= start && start <= r.end && r.owner === a[4],
        a[3],
      );
      const ring = land[r.index][0];
      assert.equal(hash(JSON.stringify(ring)), r.sha256);
      return { ...r, ring };
    });
  if (active.some((r) => r.owner === "Q12491027"))
    active.push({
      ring: [
        [114.27, -8.65],
        [114.65, -8.01],
      ],
    });
  if (v === 301)
    active.push({
      ring: [
        [94.824, 19.064],
        [94.844, 19.15],
      ],
    });
  const deltas: number[] = [];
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
      active,
    );
    if (delta) changed.push([v, i, delta]);
    deltas.push(delta);
  }
  for (const [lat, lon] of maritimeContacts(v)) {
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
assert.equal(contacts.length, 271);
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
