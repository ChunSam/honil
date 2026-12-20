import fs from "node:fs";
import assert from "node:assert/strict";
import { get, root, docs } from "./regional-views.ts";
const dir = root + "2-africa-replay/screens/",
  out = root + "africa-500-lossless/screens/";
const report = get(docs + "2-africa-replay-views.json");
const views = get(dir + "index.json", report.index);
const rows = get(dir + "comparisons.json", report.comparisons);
const plans = [];
for (const view of views) {
  const frames = [],
    sources = [];
  for (const [v, i, a, b] of rows) {
    if (view.v !== v || a === b) continue;
    assert(view.changed);
    const f = view.frames[i];
    if (f[2] >= 0.55 && f[2] <= 0.65) {
      const prior = view.frames
        .slice(0, i)
        .findLastIndex((r) => r[2] < 0.55 || r[2] > 0.65);
      if (prior >= 0) {
        frames.push(view.frames[prior]);
        sources.push([prior, false]);
      }
    }
    frames.push(f);
    sources.push([i, true]);
  }
  if (frames.length) plans.push({ ...view, frames, sources, lossless: true });
}
assert.equal(plans.length, 69);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + "index.json", JSON.stringify(plans));
