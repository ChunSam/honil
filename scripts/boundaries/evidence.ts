import { readFileSync, writeFileSync } from "node:fs";
import { ok, strictEqual } from "node:assert/strict";
import { createHash } from "node:crypto";
import { frames } from "../remaining/export.ts";
import { restoreBorders } from "../../src/data/merge.ts";
import { overlays } from "../remaining/fingerprint.ts";
type Evidence = {
  from: number;
  to: number;
  box: number[];
  role: string;
  rights: string;
  url: string;
  edition: string;
  crs: string;
  scale: number;
  tolerance: number;
  controlError: number;
};
type Target = { start: number; end: number; box: number[] };
function valid(b: number[]) {
  return (
    b.length === 4 &&
    b.every(Number.isFinite) &&
    b[0] >= -180 &&
    b[2] <= 180 &&
    b[1] >= -90 &&
    b[3] <= 90 &&
    b[0] <= b[2] &&
    b[1] <= b[3]
  );
}
// A necessary source screen. An affirmative result still needs editorial review.
export function qualifies(e: Evidence, t: Target) {
  return (
    e.from <= t.start &&
    t.start <= t.end &&
    t.end <= e.to &&
    e.role === "political" &&
    e.rights === "reuse" &&
    /^https?:\/\/[^/]+/.test(e.url) &&
    !!e.edition.trim() &&
    e.crs === "CRS84" &&
    [e.scale, e.tolerance, e.controlError].every(Number.isFinite) &&
    e.scale > 0 &&
    e.controlError >= 0 &&
    e.tolerance > 0 &&
    e.controlError <= e.tolerance &&
    valid(t.box) &&
    valid(e.box) &&
    t.box.every((v, i) => (i < 2 ? v >= e.box[i] : v <= e.box[i]))
  );
}
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const read = (path: string) => readFileSync(path, "utf8");
if (import.meta.main) {
  const dir = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const summary = JSON.parse(read(docs + "inventory.json"));
  const inventory = read(dir + "inventory.jsonl");
  strictEqual(hash(inventory), summary.inventory);
  const states = inventory
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const raw = read("data-raw/cliopatria/cliopatria.geojson");
  strictEqual(hash(raw), summary.source);
  const source = JSON.parse(raw);
  strictEqual(source.crs.properties.name, "urn:ogc:def:crs:OGC:1.3:CRS84");
  const recipes = overlays().map(({ properties: p }) => {
    const file = "data-src/overlay/" + p.id.replace(/-from-\d+$/, "") + ".json";
    const recipe = JSON.parse(read(file)).properties;
    ok(
      recipe.reviewed &&
        recipe.from <= p.from &&
        recipe.to >= p.to &&
        (recipe.id === p.id || recipe.theoryTo + 1 === p.from) &&
        p.sources.length &&
        p.sources.every((s) => /^https?:/.test(s.url)),
    );
    return {
      id: p.id,
      file,
      revision: hash(read(file)),
      from: p.from,
      to: p.to,
      confidence: p.confidence,
      sources: p.sources.map((s) => s.url),
    };
  });
  const lines: string[] = [];
  let edges = 0,
    view = 0;
  for (const { rows, start, end, view: choice } of frames(true)) {
    const state = states[view];
    strictEqual(state.start, start);
    strictEqual(state.view, choice);
    const last = end === 0 ? -1 : end;
    strictEqual(state.end, last);
    const fills = restoreBorders(rows);
    strictEqual(fills.length, state.output.length);
    for (const [i, f] of fills.entries()) {
      const [id, key, lineage, rings, digest] = state.output[i];
      strictEqual(digest, hash(JSON.stringify(f.geometry)));
      const recipe = key
        ? key.startsWith("[")
          ? JSON.parse(key)[f.properties.relabel ? 3 : 0]
          : key
        : null;
      if (recipe)
        ok(
          recipes.some(
            (p) => p.id === recipe && p.from <= start && p.to >= last,
          ) && state.recipes.includes(recipe),
        );
      for (const row of lineage) {
        const p = source.features[row].properties;
        ok(p.Type === "POLITY" && p.FromYear <= start && p.ToYear >= last);
      }
      ok(lineage.length || recipe);
      const g = f.geometry;
      for (const [part, poly] of (g.type === "Polygon"
        ? [g.coordinates]
        : g.coordinates
      ).entries()) {
        const box = [180, 90, -180, -90];
        for (const [j, r] of poly.entries()) {
          strictEqual(rings[part][j], r.length - 1);
          edges += r.length - 1;
          for (const [x, y] of r) {
            box[0] = Math.min(box[0], x);
            box[1] = Math.min(box[1], y);
            box[2] = Math.max(box[2], x);
            box[3] = Math.max(box[3], y);
          }
        }
        ok(valid(box), JSON.stringify(box));
        lines.push(
          JSON.stringify({
            view,
            output: i,
            part,
            id,
            start,
            end: last,
            box,
            rows: lineage,
            recipe,
            ringEdges: rings[part],
            precision: "unverified",
          }),
        );
      }
    }
    view++;
  }
  strictEqual(edges, summary.edges);
  strictEqual(lines.length, summary.parts);
  const data = lines.join("\n") + "\n";
  writeFileSync(dir + "evidence.jsonl", data);
  writeFileSync(
    docs + "evidence.json",
    JSON.stringify(
      {
        inventory: summary.inventory,
        ledger: hash(data),
        views: view,
        parts: lines.length,
        edges,
        recipes,
      },
      null,
      2,
    ) + "\n",
  );
  console.log({
    view,
    edges,
    parts: lines.length,
    recipes: recipes.length,
    ledger: hash(data),
  });
}
