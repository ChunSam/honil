import console from "node:console";
import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { get, hash, root, docs } from "./regional-views.ts";
import { planFrames } from "./views.ts";
import maltese from "../../data-src/byzantine-maltese-islands.json" with { type: "json" };
import djerba from "../../data-src/byzantine-djerba-islands.json" with { type: "json" };
// Conservative diagonal field of view and three-degree margin for each group.
function near([y, x, h], tunisia) {
  const c = Math.PI / 180,
    lat = (tunisia ? 34.25 : 36) * c;
  const d = Math.max(
    0,
    Math.acos(
      Math.sin(y * c) * Math.sin(lat) +
        Math.cos(y * c) *
          Math.cos(lat) *
          Math.cos((x - (tunisia ? 11 : 14.35)) * c),
    ) -
      3 * c,
  );
  return (
    d < Math.acos(1 / (1 + h)) + 0.02 &&
    Math.sin(d) < (1 + h - Math.cos(d)) * 0.69 + 0.005
  );
}
const out = root + "africa-500-regression/screens/";
mkdirSync(out, { recursive: true });
const views = new Map();
for (const region of [
  "europe",
  "west-asia",
  "central-north-asia",
  "south-asia",
  "southeast-asia",
  "east-asia",
]) {
  const base = "2-" + region;
  const plan = get(
    root + base + "/screens/index.json",
    get(docs + base + "-views.json").index,
  );
  for (const { v, file, start, end, choices, frames: prior } of plan) {
    if (start < 536 || end > 869) continue;
    const active = start >= 602 && end <= 646;
    const { frames, components } = planFrames(
      [...maltese.rules, ...(active ? djerba.rules : [])].map((r) => [r.ring]),
    );
    assert(
      components.every((c) => c.whole && c.walk.length && c.sides.length === 2),
    );
    if (!views.has(v))
      views.set(v, {
        v,
        file,
        start,
        end,
        choices,
        changed: true,
        tunisia: true,
        malta: true,
        detail: frames.length + (active ? 6 : 3),
        lossless: true,
        frames: [
          ...frames,
          ...[[36.045, 14.25], ...(active ? [[33.79, 10.88]] : [])].flatMap(
            ([y, x]) => [-0.7, 0, 0.7].map((dx) => [y, x + dx, 0.08]),
          ),
        ],
        components,
        replay: [],
      });
    const view = views.get(v);
    assert.deepEqual(
      [file, start, end, choices],
      [view.file, view.start, view.end, view.choices],
    );
    for (const [i, f] of prior.entries()) {
      if (!near(f, false) && !(active && near(f, true))) continue;
      if (f[2] >= 0.55 && f[2] <= 0.65) {
        const setup = prior
          .slice(0, i)
          .findLast((a) => a[2] < 0.55 || a[2] > 0.65);
        if (setup) view.frames.push(setup);
      }
      view.replay.push([region, i, view.frames.push(f) - 1]);
    }
  }
}
assert.equal(views.size, 69);
const data = JSON.stringify([...views.values()]);
if (process.argv.includes("--check"))
  assert.equal(readFileSync(out + "index.json", "utf8"), data);
else writeFileSync(out + "index.json", data);
console.log(
  hash(data),
  [...views.values()].reduce((n, v) => n + v.frames.length * 2, 0),
);
