import { strict as assert } from "node:assert";
import type { CoastDetours } from "../../src/data/coast-detours.ts";

// Continue a coast build from one displayed state. Paths and patches are
// numbered by first use, so the earlier states own a prefix of both lists.
// Only valid while the source of the kept states is unchanged.
export function keepBefore<S extends { start: number; end: number }>(
  data: CoastDetours,
  plan: S[],
  year?: number,
) {
  const at =
    year === undefined ? 0 : plan.findIndex(({ start }) => start === year);
  assert(at >= 0, `no displayed state starts in ${year}`);
  const done = plan.slice(0, at);
  const states = data.states.flatMap((s) => {
    const inside = done.filter(({ start }) => start >= s.from && start <= s.to);
    return inside.length
      ? [{ ...s, to: Math.min(s.to, inside.at(-1)!.end) }]
      : [];
  });
  const used = (lists: (Record<string, number[]> | undefined)[]) =>
    lists
      .flatMap((v) => Object.values(v ?? {}).flat())
      .reduce((most, v) => Math.max(most, v + 1), 0);
  return {
    todo: plan.slice(at),
    states,
    paths: data.paths.slice(0, used(states.map((s) => s.rows))),
    patches: (data.patches ?? []).slice(0, used(states.map((s) => s.patches))),
  };
}
// Read "--from YEAR".
export function fromYear(args: readonly string[]) {
  const at = args.indexOf("--from");
  if (at < 0) return;
  const year = Number(args[at + 1]);
  assert(Number.isInteger(year), "--from needs a year");
  return year;
}
