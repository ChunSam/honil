import fs from "node:fs";
import clip from "polygon-clipping";
import { auditBudget } from "./budget.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { detailedLand } from "../build-land.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  pace = auditBudget();
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  ),
  atlas = get("public/data/base/coast.json");
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const land = (await detailedLand()).features.flatMap(multi);
import { createHash } from "node:crypto";
const folder = "coverage/boundaries/3-europe/";
const shore = new Set(land[4][0].map((p) => p.join()));
const boxRing = ([w, s, e, n]) => [
  [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ],
];
const europe = clip.intersection(land[4], boxRing([-17, 29, 53, 77]));
const masks = [];
for (let w = -16; w < 52; w += 6)
  for (let s = 30; s < 76; s += 6) {
    await pace();
    const b = [w - 1, s - 1, Math.min(w + 7, 53), Math.min(s + 7, 77)];
    const mask = clip.intersection(europe, boxRing(b));
    if (!mask.some((poly) => poly[0].some((p) => shore.has(p.join()))))
      continue;
    masks.push({ mask, b, cache: new Map() });
  }
import { connectedGap } from "./coastal-candidate.ts";
const failures = [],
  gaps = {},
  hits = [];
const ids = new Set(
  fs
    .readFileSync("docs/review/boundaries/3-europe-scope.csv", "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((r) => r.split(",")[0]),
);
for (const [v, { file, start, end, choices }] of inv.entries()) {
  if (start < 1000 || start > 1499) continue;
  await pace();
  const features = shoreFit(
    displayBorders(
      mergeYear(
        toPolities(get("public/data/base/" + file)),
        all,
        start,
        new Set(choices),
      ),
    ),
    (x, y) => isLand(atlas, x, y),
  );
  const parts = features.flatMap((f) =>
    multi(f).map((poly, j) => ({
      id: f.properties.id,
      row: f.properties.row,
      j,
      poly,
      b: bounds([poly]),
    })),
  );
  for (const {
    mask,
    b: [w, s, e, n],
    cache,
  } of masks) {
    await pace();
    const local = parts.filter((p) => overlaps(p.b, [w, s, e, n]));
    for (const original of local) {
      const { row, id, j, poly } = original;
      if (!ids.has(id) || row === undefined) continue;
      const key = JSON.stringify(poly);
      if (!cache.has(key)) {
        const candidates = [];
        for (const gap of clip.difference(mask, poly)) {
          const b = bounds([gap]);
          if (
            b[0] <= w + 1e-8 ||
            b[1] <= s + 1e-8 ||
            b[2] >= e - 1e-8 ||
            b[3] >= n - 1e-8
          )
            continue;
          if (!gap[0].some((p) => shore.has(p.join()))) continue;
          if (!gap[0].some((p) => !shore.has(p.join()))) continue;
          const size = area([gap]);
          if (size < 0.000001) continue;
          const connected = connectedGap(gap, poly);
          if (connected === null) failures.push({ v, id, row, j, b, size });
          if (!connected) continue;
          const hash = createHash("sha256")
            .update(JSON.stringify(gap))
            .digest("hex");
          candidates.push({ hash, b, gap, size });
        }
        cache.set(key, candidates);
      }
      for (const { hash, b, gap, size } of cache.get(key)) {
        if (
          local.some(
            (p) =>
              p !== original &&
              overlaps(b, p.b) &&
              clip.intersection(p.poly, gap).length,
          )
        )
          continue;
        gaps[hash] = gap;
        hits.push([v, start, Math.min(end, 1499), id, row, j, hash, size, b]);
      }
    }
  }
}
const changes = [
  ...new Map(hits.map((x) => [x.slice(0, 7).join(), x])).values(),
];
fs.writeFileSync(
  folder + "mainland.json",
  JSON.stringify({ changes, gaps, failures }),
);
