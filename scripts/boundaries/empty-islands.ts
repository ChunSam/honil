import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { zones } from "./batches.ts";
import { format } from "prettier";
import { emptyPeriod, ringExcludesZone } from "./empty-batch.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
const [era, , , count] = emptyPeriod(process.argv[3]);
const zone = Number(process.argv[2]),
  prefix = "docs/review/boundaries/" + era + "-" + zones[zone] + "-0";
const read = (path: string) => readFileSync(path, "utf8"),
  get = (path: string) => JSON.parse(read(path)),
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
const manifest = read("coverage/boundaries/inventory.jsonl");
assert.equal(
  hash(manifest),
  get("docs/review/boundaries/inventory.json").inventory,
);
const inv = manifest
  .trim()
  .split("\n")
  .map((s) => JSON.parse(s));
const atlas = get("dist/data/base/coast.json"),
  overlays = runtimeOverlays(
    get("dist/data/overlay/east-asia.geojson").features,
    false,
  );
const pace = auditBudget();
const states = [];
for (const { i, start, end, view } of get(prefix + "7.json")) {
  await pace();
  const { choices, file, output } = inv[i];
  const base = toPolities(get("dist/data/base/" + file));
  const show = (y: number) =>
    shoreFit(
      displayBorders(mergeYear(base, overlays, y, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
    );
  const features = show(start),
    digest = hash(JSON.stringify(features));
  assert.equal(digest, hash(JSON.stringify(show(end))));
  assert.deepEqual(
    features.map((f) => f.properties.id),
    output.map(([id]: string[]) => id),
  );
  let parts = 0;
  for (const { geometry: g, properties: p } of features)
    for (const part of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
      assert(ringExcludesZone(part[0], zone), p.id);
      parts++;
    }
  states.push({ i, start, end, view, parts, digest });
}
assert.equal(states.length, count);
const physical = get(prefix + "6.json").physical;
writeFileSync(
  prefix + "8.json",
  await format(JSON.stringify({ physical, states }), { parser: "json" }),
);
console.log(
  physical.length,
  states.reduce((n, s) => n + s.parts, 0),
);
