// List ground that two countries paint at once in the final display.
// Usage: node scripts/boundaries/period-overlaps.ts START END
import { strict as assert } from "node:assert";
import { writeFileSync } from "node:fs";
import type { Polygon } from "polygon-clipping";
import { area, bounds, intersect, overlaps } from "../remaining/measure.ts";
import { fillsOf, thickness } from "./bare-land.ts";
import { displayStates, draw } from "./states.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
type Shared = { km2: number; wide: number; box: number[] };
const pairs = new Map<string, Shared[]>();
const found = new Map<string, { to: number; [key: string]: unknown }>();
const counts = [];
for (const e of displayStates(from, to)) {
  const shown = draw(e, "detours");
  const names = new Map(
    shown.map((f) => [f.properties.id, f.properties.name as string]),
  );
  const fills = fillsOf(shown);
  const count = { year: e.start, theory: e.theory, shared: 0, km2: 0 };
  for (const [i, a] of fills.entries())
    for (const b of fills.slice(0, i)) {
      if (a.id === b.id || !overlaps(a.b, b.b)) continue;
      const pair = [a.key, b.key].join("|");
      let list = pairs.get(pair);
      if (!list) {
        list = intersect([a.poly], [b.poly])
          .filter((p: Polygon) => area([p]) >= 3)
          .map((p: Polygon) => ({
            km2: Math.round(area([p])),
            wide: +thickness(p, 40).toFixed(1),
            box: bounds([p]).map((v) => +v.toFixed(2)),
          }))
          .filter(({ wide }) => wide >= 1.8);
        pairs.set(pair, list);
      }
      for (const s of list) {
        count.shared++;
        count.km2 += s.km2;
        const key = [a.id, b.id, ...s.box].join();
        const old = found.get(key);
        if (old) old.to = e.end;
        else
          found.set(key, {
            from: e.start,
            to: e.end,
            names: [names.get(a.id), names.get(b.id)],
            ...s,
          });
      }
    }
  counts.push(count);
  console.log(JSON.stringify(count));
}
writeFileSync(
  `coverage/boundaries/overlaps-${from}-${to}.json`,
  JSON.stringify({ counts, found: [...found.values()] }),
);
