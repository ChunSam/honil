// Join coast builds made with --part into src/data/coast-detours.json.
// Usage: node scripts/boundaries/join-coasts.ts detours|patches|strips 1800-1913 ...
// The parts of a fit period must cover all of it, in order. A period without
// parts keeps what src/data/coast-detours.json holds for it.
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import type { CoastDetours } from "../../src/data/coast-detours.ts";
import { FIT_PERIODS } from "../../src/data/fit-periods.ts";
import { joinParts, partFile } from "./resume.ts";

const FILE = "src/data/coast-detours.json";
const read = (file: string): CoastDetours =>
  JSON.parse(readFileSync(file, "utf8"));
const [kind, ...names] = process.argv.slice(2);
assert(["detours", "patches", "strips"].includes(kind));
const years = names.map((n) => {
  const found = n.match(/^(-?\d+)-(-?\d+)$/);
  assert(found, n + " is not a pair of years");
  return [Number(found[1]), Number(found[2])] as const;
});
const current = read(FILE);
const used = new Set<(typeof years)[number]>();
const joined = joinParts(
  FIT_PERIODS.flatMap(([a, b]) => {
    const own = years.filter(([from, to]) => from >= a && to <= b);
    if (!own.length)
      return [
        {
          ...current,
          states: current.states.filter((s) => s.from >= a && s.to <= b),
        },
      ];
    let next = a;
    for (const part of own) {
      assert.equal(part[0], next, "the parts must cover the fit period");
      // There is no year 0.
      next = part[1] + 1 || 1;
      used.add(part);
    }
    assert.equal(next, b + 1, "the parts must cover the fit period");
    return own.map(([from, to]) => read(partFile(kind, from, to)));
  }),
);
assert.equal(used.size, years.length, "a part lies outside the fit periods");
writeFileSync(FILE, JSON.stringify(joined) + "\n");
console.log(
  `${joined.paths.length} paths, ${joined.patches?.length ?? 0} patches, ${joined.states.length} states`,
);
