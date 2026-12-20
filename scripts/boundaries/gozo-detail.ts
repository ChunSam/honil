import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { planFrames } from "./views.ts";
import { root, get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import rules from "../../data-src/gozo-islands.json" with { type: "json" };
const dir = root + "gozo-detail/screens/";
mkdirSync(dir, { recursive: true });
const plans = get(root + "gozo-regression/screens/index.json").map(
  (state: { start: number; v: number }) => {
    const rule = rules.rules.find(
      (r) => r.reviewed && r.start <= state.start && state.start <= r.end,
    )!;
    const { frames, components } = planFrames([[rule.ring]]);
    assert(components[0].whole && components[0].walk.length);
    return {
      ...state,
      frames: [
        ...frames,
        ...[-0.7, 0, 0.7].map((dx) => [36.045, 14.25 + dx, 0.08]),
      ],
    };
  },
);
assert.equal(plans.length, 38);
const data = JSON.stringify(plans);
if (!process.argv.includes("--check")) writeFileSync(dir + "index.json", data);
else {
  assert.equal(readFileSync(dir + "index.json", "utf8"), data);
  const index = hash(data),
    ledger = [],
    outside: number[][] = [];
  for (const { v, frames } of plans) {
    for (const [i, f] of frames.entries()) {
      const [a, b] = ["old", "new"].map((m) =>
        readFileSync(dir + index + "/" + v + "-" + m + "-" + i + ".jpg"),
      );
      const delta = islandPixels(a, b, v, f, outside, rules.rules);
      if (i >= frames.length - 3) assert(delta > 0);
      ledger.push([v, i, hash(a), hash(b), delta]);
    }
  }
  assert.deepEqual(outside, []);
  writeFileSync(dir + "ledger.json", JSON.stringify(ledger));
  console.log(index, ledger.length, hash(JSON.stringify(ledger)));
}
