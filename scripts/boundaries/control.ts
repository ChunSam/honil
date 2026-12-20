import { deepStrictEqual, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { isLand } from "../../src/globe/shore-fit.ts";
import type { CoastAtlas } from "../../src/globe/world-coast.ts";
import { probeScreen } from "./screen.ts";

// Synthetic ownership and observed pixels over a real two-tile land mask.
// The seam at 10E is present on both the wet and dry rows.
const expected = [9.9, 10, 10.1].map((x) => ({
  x,
  y: 44.5,
  owner: "test",
  rgb: [132, 165, 215],
}));
const mask = [
  ...expected,
  ...[9.9, 10, 10.1].map((x) => ({
    x,
    y: 43.5,
    owner: null,
    rgb: [44, 78, 114],
  })),
];
export const observations = ["test", "test", "test", null, null, null].map(
  (picked, i) => ({ i, picked }),
);
const rgba = new Uint8Array(201 * 201 * 4);
for (let y = 0; y < 201; y++)
  for (let x = 0; x < 201; x++)
    rgba.set(
      y < 100 ? [132, 165, 215, 255] : [44, 78, 114, 255],
      (y * 201 + x) * 4,
    );
export function control(
  picks: typeof observations,
  land: (x: number, y: number) => boolean,
  data: Uint8Array = rgba,
) {
  deepStrictEqual(
    picks.map((p) => p.i),
    mask.map((_, i) => i),
  );
  return probeScreen(
    { width: 201, height: 201, data },
    {
      width: 201,
      height: 201,
      lat: 44,
      lng: 10,
      altitude: 0.08,
      fov: 50,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    },
    mask.map((p, i) => ({ ...p, picked: picks[i].picked })),
    land,
  );
}
if (import.meta.main) {
  const read = (p: string) => readFileSync(p, "utf8");
  const atlas: CoastAtlas = JSON.parse(read("public/data/base/coast.json"));
  for (const id of [486, 487])
    atlas.overview[id] = JSON.parse(
      read("public/data/base/coast/" + id + ".json"),
    );
  deepStrictEqual(
    control(observations, (x, y) => isLand(atlas, x, y)),
    [],
  );
  const inv = read("coverage/boundaries/inventory.jsonl")
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const ledger = read("coverage/boundaries/evidence.jsonl");
  const sum = JSON.parse(read("docs/review/boundaries/evidence.json"));
  const sha = (s: string) => createHash("sha256").update(s).digest("hex");
  ok(
    sha(ledger) === sum.ledger &&
      sha(read("coverage/boundaries/inventory.jsonl")) === sum.inventory,
  );
  const rows = ledger.trim().split("\n");
  const scans = read("coverage/boundaries/baseline.csv").trim().split("\n");
  ok(
    sha(read("coverage/boundaries/baseline.csv")) ===
      JSON.parse(read("docs/review/boundaries/baseline.json")).hash,
  );
  const digest = createHash("sha256");
  let part = 0,
    ring = 1;
  for (const [v, view] of inv.entries()) {
    const bytes = read("coverage/boundaries/graphs/" + v + ".json");
    digest.update(bytes);
    const graph = JSON.parse(bytes);
    deepStrictEqual(
      [graph.start, graph.end, graph.choice],
      [view.start, view.end, view.view],
    );
    ok(graph.paths.length === view.output.length);
    for (const [i, paths] of graph.paths.entries()) {
      const [id, , lineage, counts] = view.output[i];
      ok(paths.length === counts.length);
      for (const [j, p] of paths.entries()) {
        const e = JSON.parse(rows[part++]);
        deepStrictEqual(
          [e.view, e.output, e.part, e.id, e.rows, e.ringEdges],
          [v, i, j, id, lineage, counts[j]],
        );
        ok(p.length === counts[j].length);
        for (const [k, refs] of p.entries()) {
          ok(
            refs.length === counts[j][k] &&
              scans[ring++].startsWith([v, i, j, k].join(",") + ","),
          );
        }
      }
    }
  }
  ok(
    digest.digest("hex") ===
      JSON.parse(read("docs/review/boundaries/graphs.json")).hash,
  );
  ok(part === rows.length && ring === scans.length);
  console.log({
    fixtures: mask.length,
    views: inv.length,
    part,
    rings: ring - 1,
  });
}
