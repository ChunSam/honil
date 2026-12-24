import { readFileSync } from "node:fs";
import { toPolities } from "../../src/data/loader.ts";
import { mergeFills } from "../../src/data/merge.ts";
import {
  epochs,
  overlays as production,
  theories as choices,
} from "./fingerprint.ts";
import { activeGroups, type Theory } from "../../src/data/theories.ts";

const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
// A change after 1 BCE can create an artificial zero-only interval.
export function historicalSlices(cuts: number[], end: number) {
  return cuts.flatMap((start, i) => {
    const last = (cuts[i + 1] ?? end + 1) - 1;
    const lo = start === 0 ? 1 : start,
      hi = last === 0 ? -1 : last;
    return lo <= hi ? [[lo, hi]] : [];
  });
}
export function* frames(includeOverlays = false) {
  const overlays = production(),
    theories = choices();
  for (const { file, start, end } of epochs()) {
    const base = toPolities(read("base/" + file));
    const cuts = [
      ...new Set<number>([
        start,
        ...[...overlays.map((f) => f.properties), ...theories]
          .flatMap((p) => [
            p.from,
            p.to + 1,
            ...("wholePartsThrough" in p && p.wholePartsThrough !== undefined
              ? [p.wholePartsThrough + 1]
              : []),
          ])
          .filter((y) => y > start && y <= end),
      ]),
    ].sort((a, b) => a - b);
    for (const [y, last] of historicalSlices(cuts, end)) {
      let sets: Theory[][] = [[]];
      for (const group of activeGroups(theories, y, overlays))
        sets = sets.flatMap((s) => group.map((t) => [...s, t]));
      for (const s of sets) {
        const rows = mergeFills(
          base,
          overlays,
          y,
          new Set(s.map((t) => t.id)),
        ).filter(
          (f) => includeOverlays || f.properties.source === "cliopatria",
        );
        yield {
          base,
          file,
          choices: s.map((t) => t.id),
          rows,
          start: y,
          end: last,
          view:
            s
              .filter((t) => !t.default)
              .map((t) => t.id)
              .join(",") || "default",
        };
      }
    }
  }
}
