import fs from "node:fs";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { area, bounds } from "../remaining/measure.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { get, root, docs } from "./regional-views.ts";
const read = (p) => get("public/data/" + p),
  atlas = read("base/coast.json");
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const inv = fs
  .readFileSync(root + "inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const report = get(docs + "2-southeast-asia.json"),
  out = [];
for (const [v, i] of report.sequence) {
  const info = report.observations[i];
  if (!info.counts.overlap) continue;
  const entry = get(root + "2-southeast-asia/" + i + ".json", info.digest);
  const { file, start, end, choices } = inv[v];
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    overlays,
    start,
    new Set(choices),
  );
  const fills = shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  const ids = [
    ...new Set(
      entry.changes.flatMap(([, hits]) =>
        hits.flatMap(([, , indices]) =>
          indices.length > 1 ? indices.map((k) => entry.names[k]) : [],
        ),
      ),
    ),
  ];
  assert.equal(ids.length, 2);
  const [a, b] = ids.map(
    (id) => fills.find((f) => f.properties.id === id).geometry.coordinates,
  );
  const hit = clip.intersection(a, b);
  out.push({
    v,
    start,
    end,
    choices,
    ids,
    flags: info.counts.overlap,
    areaKm2: area(hit),
    extent: hit.length ? bounds(hit) : null,
    maxWindowKm2: Math.max(...entry.results.map((r) => r.duplicate)),
  });
}
fs.writeFileSync(docs + "sea-500-contacts.json", JSON.stringify(out));
