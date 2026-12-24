// Join coast builds made with --part into src/data/coast-detours.json.
// Usage: node scripts/boundaries/join-coasts.ts detours|patches 1800-1913 ...
// Give the parts in the order of FIT_PERIODS. They must cover every period.
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { FIT_PERIODS } from "../../src/data/fit-periods.ts";
import { joinParts, partFile } from "./resume.ts";

const [kind, ...names] = process.argv.slice(2);
assert(kind === "detours" || kind === "patches");
const years = names.map((n) => n.split("-").map(Number));
const spans: number[][] = [];
for (const [from, to] of years) {
  const last = spans.at(-1);
  const inside = FIT_PERIODS.some(([a, b]) => last?.[0] === a && to <= b);
  if (last && inside && last[1] === from - 1) last[1] = to;
  else spans.push([from, to]);
}
assert.deepEqual(spans, FIT_PERIODS, "the parts must cover the fit periods");
const joined = joinParts(
  years.map(([a, b]) => JSON.parse(readFileSync(partFile(kind, a, b), "utf8"))),
);
writeFileSync("src/data/coast-detours.json", JSON.stringify(joined) + "\n");
console.log(
  `${joined.paths.length} paths, ${joined.patches?.length ?? 0} patches, ${joined.states.length} states`,
);
