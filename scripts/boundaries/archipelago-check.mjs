import goryeo from "../../data-src/goryeo-islands.json" with { type: "json" };
import process from "node:process";
import assert from "node:assert/strict";
import fs from "node:fs";
import console from "node:console";
import { createHash } from "node:crypto";
import { detailedLand, landSource } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { bounds, overlaps } from "../remaining/measure.ts";
import clip from "polygon-clipping";
import offshore from "../../data-src/offshore-islands.json" with { type: "json" };
import archipelago from "../../data-src/archipelago-islands.json" with { type: "json" };
import {
  beforeEastern,
  markEasternIslands,
  easternNotes,
} from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
const extra = process.argv.includes("--offshore");
const korean = process.argv.includes("--goryeo");
const draft = korean ? goryeo : extra ? offshore : archipelago;
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
assert.equal(landSource, draft.coast);

for (const r of draft.rules) {
  assert.deepEqual([r.ring], land[r.index]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(r.ring)).digest("hex"),
    r.sha256,
  );
  assert(!firstCrossing(r.ring));
}
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p)),
  atlas = get("base/coast.json");
const overlays = runtimeOverlays(
  get("overlay/east-asia.geojson").features,
  false,
);
const preview = process.argv.includes("--preview");
const multi = ({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates;
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const states = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .filter((s) => s.start >= 500 && s.end <= 999);
assert.equal(states.length, 105);
const counts = new Map();
for (const s of states) {
  const base = toPolities(get("base/" + s.file));
  const select = (y) => {
    const rows = mergeYear(base, overlays, y, new Set(s.choices));
    const selected = preview ? markEasternIslands(rows, y, true) : rows;
    return extra || korean
      ? selected
      : beforeEastern(
          selected,
          offshore.rules.map((r) => r.index),
        );
  };
  const rows = select(s.start),
    after = show(rows),
    before = show(
      beforeEastern(
        rows,
        draft.rules
          .filter((r) => s.start >= r.start && s.end <= r.end)
          .map((r) => r.index),
      ),
    );
  assert.deepEqual(after, show(select(s.end)));
  const expected = draft.rules.filter(
    (r) => (preview || r.reviewed) && s.start >= r.start && s.end <= r.end,
  );
  const added = [];
  for (const [i, f] of after.entries()) {
    const rules = easternNotes(f.properties).filter((r) =>
      draft.rules.some((d) => d.id === r.id),
    );
    if (!rules.length) {
      assert.deepEqual(f.geometry, before[i].geometry);
      continue;
    }
    const old = multi(before[i]),
      now = multi(f);
    assert.deepEqual(now.slice(0, old.length), old);
    assert.equal(now.length, old.length + rules.length);
    for (const [j, r] of rules.entries()) {
      assert.equal(f.properties.id, r.owner);
      assert.equal(
        r.parts[korean ? f.properties.overlayId : f.properties.row],
        -1,
      );
      const p = now[old.length + j];
      assert.deepEqual(p, land[r.index]);
      for (const other of after.flatMap(multi)) {
        if (p !== other && overlaps(bounds([p]), bounds([other])))
          assert.deepEqual(clip.intersection(p, other), []);
      }
      added.push(r.id);
      counts.set(r.id, 1 + (counts.get(r.id) ?? 0));
    }
  }
  assert.deepEqual(
    added,
    expected.map((r) => r.id),
  );
}
for (const r of draft.rules)
  assert.equal(
    counts.get(r.id) ?? 0,
    preview || r.reviewed
      ? new Map([
          [710, 22],
          [748, 12],
          [793, 39],
          [806, 37],
          [983, 2],
          [996, 1],
        ]).get(r.start)
      : 0,
  );
console.log({ states: states.length, counts });
