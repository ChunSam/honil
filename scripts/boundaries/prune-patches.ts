// Leave out coast patches on ground that a later rule has coloured. Such a
// patch would be drawn a second time, with a line round it.
// Run after build-source-fragments.ts when a rule fills more cells. It only
// removes patches: new bare ground needs build-coast-patches.ts.
// Usage: node scripts/boundaries/prune-patches.ts
import { writeFileSync } from "node:fs";
import type { Polygon } from "polygon-clipping";
import loaded from "../../src/data/coast-detours.json" with { type: "json" };
import type { CoastDetours } from "../../src/data/coast-detours.ts";
import { FIT_PERIODS } from "../../src/data/fit-periods.ts";
import { area, bounds, intersect, overlaps } from "../remaining/measure.ts";
import { fillsOf, type Fill } from "./bare-land.ts";
import { prunePatches } from "./resume.ts";
import { displayStates, draw } from "./states.ts";

const data = structuredClone(loaded) as unknown as CoastDetours;
// The drawing below reads this same object: draw without the patches.
for (const s of loaded.states as unknown as CoastDetours["states"])
  delete s.patches;
const plan = FIT_PERIODS.flatMap(([a, b]) => displayStates(a, b));
const drawn = new Map<(typeof plan)[number], Fill[]>();
const fills = (state: (typeof plan)[number]) => {
  let list = drawn.get(state);
  if (!list) {
    drawn.clear();
    drawn.set(state, (list = fillsOf(draw(state, "detours"))));
  }
  return list;
};
const pruned = prunePatches(data, plan, (state, id, patch) => {
  const poly = patch as Polygon,
    box = bounds([poly]);
  const own = fills(state)
    .filter((f) => f.id === id && overlaps(f.b, box))
    .map((f) => f.poly);
  // build-coast-patches.ts ignores bare ground under half a square kilometre.
  const covered =
    own.length > 0 && area([poly]) - area(intersect([poly], own)) < 0.5;
  if (covered)
    console.log(
      state.start,
      state.end,
      id,
      box.map((v) => v.toFixed(2)).join(),
    );
  return covered;
});
writeFileSync("src/data/coast-detours.json", JSON.stringify(pruned) + "\n");
console.log(
  `${data.patches!.length} to ${pruned.patches?.length ?? 0} patches, ${data.states.length} to ${pruned.states.length} states`,
);
