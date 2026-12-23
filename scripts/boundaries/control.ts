import { deepStrictEqual, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { isLand } from "../../src/globe/shore-fit.ts";
import type { CoastAtlas } from "../../src/globe/world-coast.ts";
import { omissionNote } from "../../src/data/display-omissions.ts";
import { peninsulaRules } from "../../src/data/peninsula.ts";
import type { PolityFeature } from "../../src/data/loader.ts";
import { probeScreen } from "./screen.ts";

type Props = PolityFeature["properties"];
// The scan reads the displayed coast and the graph reads the source outline.
// Approved recipes are the only reason for their rings to differ: an omission
// drops the parts it lists, and a peninsula can enclose one hole in its part.
// Returns the recipe behind a difference, or null when the rings are the same.
export function ringChange(p: Props, source: number[], shown: number[]) {
  const same = (a: number[]) => a.join() === shown.join();
  if (same(source)) return null;
  const omission = omissionNote(p);
  if (omission) {
    const parts: Partial<Record<number, number[]>> = omission.parts;
    const [, , at, ...listed] = parts[p.row!]!;
    if (omission.rings) ok(at + listed.length === source.length);
    ok(source[at] === 1);
    if (same(source.filter((_, i) => (omission.rings ? i < at : i !== at))))
      return omission.id;
  }
  for (const rule of peninsulaRules(p)) {
    const at = (rule.parts as Partial<Record<number, number>>)[p.row!];
    if (same(source.map((n, i) => (i === at ? n + 1 : n)))) return rule.id;
  }
  throw Error("Unexplained rings in row " + p.row + " of " + p.id);
}
// Rows whose displayed rings differ, by recipe. Any other count is a change
// in the display that needs a look before this table follows it.
const changedRows = {
  "later-yan-altai-387": 10,
  "anatolia-510": 14,
  "anatolia-630": 10,
  "anatolia-682": 6,
  "anatolia-724": 57,
  "west-franks-iceland-860": 20,
  "anatolia-1000": 10,
};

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
  const raw: { properties: { FromYear: number; ToYear: number } }[] =
    JSON.parse(read("data-raw/cliopatria/cliopatria.geojson")).features;
  const scanned = new Map<string, number[]>();
  for (const line of scans.slice(1)) {
    const [v, i, j, k] = line.split(",").map(Number);
    const key = v + "," + i;
    const parts = scanned.get(key) ?? [];
    if (!scanned.has(key)) scanned.set(key, parts);
    // Every part and ring is listed once, in order.
    ok(k ? j === parts.length - 1 && k === parts[j] : j === parts.length);
    parts[j] = k + 1;
  }
  const changed: Record<string, number> = {};
  let part = 0,
    rings = 0,
    outputs = 0;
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
      const shown = scanned.get(v + "," + i);
      ok(shown);
      outputs++;
      const source = counts.map((c: number[]) => c.length);
      if (source.join() !== shown.join()) {
        ok(view.output[i][1] === null && lineage.length === 1);
        const { FromYear: from, ToYear: to } = raw[lineage[0]].properties;
        const p = { id, row: lineage[0], from, to, source: "cliopatria" };
        const rule = ringChange(p as Props, source, shown)!;
        changed[rule] = (changed[rule] ?? 0) + 1;
      }
      for (const [j, p] of paths.entries()) {
        const e = JSON.parse(rows[part++]);
        deepStrictEqual(
          [e.view, e.output, e.part, e.id, e.rows, e.ringEdges],
          [v, i, j, id, lineage, counts[j]],
        );
        ok(p.length === counts[j].length);
        for (const [k, refs] of p.entries()) {
          ok(refs.length === counts[j][k]);
          rings++;
        }
      }
    }
  }
  ok(
    digest.digest("hex") ===
      JSON.parse(read("docs/review/boundaries/graphs.json")).hash,
  );
  ok(part === rows.length && outputs === scanned.size);
  deepStrictEqual(changed, changedRows);
  console.log({
    fixtures: mask.length,
    views: inv.length,
    part,
    rings,
    scans: scans.length - 1,
    changed,
  });
}
