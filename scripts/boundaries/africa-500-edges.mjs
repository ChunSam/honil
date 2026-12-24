import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { beforeAfricaCE } from "./africa-500-camera.ts";
import maltese from "../../data-src/byzantine-maltese-islands.json" with { type: "json" };
import tunisian from "../../data-src/byzantine-djerba-islands.json" with { type: "json" };
const read = (p) => JSON.parse(readFileSync(p));
const atlas = read("public/data/base/coast.json");
const overlays = runtimeOverlays(
  read("public/data/overlay/east-asia.geojson").features,
  false,
);
const dir = "coverage/boundaries/2-africa-replay/screens/";
const result = [];
for (const { v, file, start, choices } of read(dir + "index.json")) {
  const plan = read(dir + v + ".json");
  const rows = mergeYear(
    toPolities(read("public/data/base/" + file)),
    overlays,
    start,
    new Set(choices),
  );
  const counts = new Map();
  const active = [...maltese.rules, ...tunisian.rules].filter(
    (r) => r.start <= start && r.end >= start,
  );
  for (const mode of ["before", "after"]) {
    await pace();
    const old = mode === "before";
    const shown = shoreFit(
      displayBorders(old ? beforeAfricaCE(rows) : rows),
      (x, y) => isLand(atlas, x, y),
      false,
      "current",
    );
    assert.equal(
      createHash("sha256").update(JSON.stringify(shown)).digest("hex"),
      plan[mode],
    );
    if (old)
      for (const r of active.filter((r) => r.index)) {
        const f = shown.find(
          (f) =>
            f.properties.id === r.owner &&
            Object.hasOwn(r.parts, f.properties.row),
        );
        const j = r.parts[f.properties.row];
        if (j < 0) continue;
        const ring = f.geometry.coordinates[j][0];
        active.push({ ring });
      }
    for (const [id, { geometry: g }] of shown.entries()) {
      for (const ring of g.type === "Polygon"
        ? g.coordinates
        : g.coordinates.flat()) {
        for (let i = 1; i < ring.length; i++) {
          const key = JSON.stringify([id, ...[ring[i - 1], ring[i]].sort()]);
          const count = (counts.get(key) ?? 0) + (old ? -1 : 1);
          if (count) counts.set(key, count);
          else counts.delete(key);
        }
      }
    }
  }
  const boxes = active.map(({ ring }) =>
    [0, 1].map((i) => {
      const a = ring.map((p) => p[i]);
      return [Math.min(...a) - 1e-7, Math.max(...a) + 1e-7];
    }),
  );
  const outside = [...counts.keys()]
    .map((k) => JSON.parse(k))
    .filter(
      ([, a, b]) =>
        !boxes.some((box) =>
          [a, b].every((p) =>
            box.every(([lo, hi], i) => lo <= p[i] && p[i] <= hi),
          ),
        ),
    );
  result.push([v, counts.size, outside.length, outside.slice(0, 2)]);
  assert.equal(outside.length, 0);
  assert.equal(counts.size > 0, start >= 536 && start <= 869);
}
writeFileSync(
  "docs/review/boundaries/africa-500-edges.json",
  JSON.stringify(result) + "\n",
);
