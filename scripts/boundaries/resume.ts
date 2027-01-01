import { strict as assert } from "node:assert";
import type { Position } from "geojson";
import type { CoastDetours } from "../../src/data/coast-detours.ts";

type Years = { start: number; end: number; theory?: string };
// Continue a coast build from one displayed state. Paths and patches are
// numbered by first use, so the earlier states own a prefix of both lists.
// Only valid while the source of the kept states is unchanged.
export function keepBefore<S extends Years>(
  data: CoastDetours,
  plan: S[],
  year?: number,
) {
  const at =
    year === undefined ? 0 : plan.findIndex(({ start }) => start === year);
  assert(at >= 0, `no displayed state starts in ${year}`);
  const done = plan.slice(0, at);
  const states = data.states.flatMap((s) => {
    const inside = done.filter(
      ({ start, theory }) =>
        start >= s.from && start <= s.to && theory === s.theory,
    );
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
// Read "--part START END": build only these years, into a file of their own.
export function partYears(args: readonly string[]) {
  const at = args.indexOf("--part");
  if (at < 0) return;
  const [from, to] = args.slice(at + 1, at + 3).map(Number);
  assert(
    Number.isInteger(from) && Number.isInteger(to) && from <= to,
    "--part needs two years",
  );
  return [from, to] as const;
}
export const partFile = (kind: string, from: number, to: number) =>
  `coverage/boundaries/${kind}-part-${from}-${to}.json`;

// Join builds of separate years. The result equals one build of all years in
// this order: lists are numbered by first use, and equal neighbours merge.
export function joinParts(parts: CoastDetours[]): CoastDetours {
  const paths = new Map<string, number>(),
    patches = new Map<string, number>();
  const states: CoastDetours["states"] = [];
  for (const part of parts) {
    assert(part.coast === parts[0].coast, "parts use different coasts");
    const move = (
      rows: Record<string, number[]>,
      list: unknown[],
      seen: Map<string, number>,
    ) => {
      const used = [...new Set(Object.values(rows).flat())].sort(
        (a, b) => a - b,
      );
      const place = new Map(
        used.map((i) => {
          const key = JSON.stringify(list[i]);
          if (!seen.has(key)) seen.set(key, seen.size);
          return [i, seen.get(key)!];
        }),
      );
      return Object.fromEntries(
        Object.entries(rows).map(([id, v]) => [
          id,
          v.map((i) => place.get(i)!),
        ]),
      );
    };
    for (const s of part.states) {
      const next = {
        ...s,
        rows: move(s.rows, part.paths, paths),
        ...(s.patches && {
          patches: move(s.patches, part.patches ?? [], patches),
        }),
      };
      const last = states.at(-1);
      const same = ({ rows, patches, theory }: typeof next) =>
        JSON.stringify([rows, patches, theory]);
      if (last && last.to === s.from - 1 && same(last) === same(next))
        last.to = s.to;
      else states.push(next);
    }
  }
  const list = (seen: Map<string, number>) =>
    [...seen.keys()].map((v) => JSON.parse(v));
  return {
    coast: parts[0].coast,
    paths: list(paths),
    states,
    ...(patches.size && { patches: list(patches) }),
  };
}

// Leave out each patch in the displayed states where its country already
// covers the ground. States that end up equal join again.
export function prunePatches<S extends Years>(
  data: CoastDetours,
  plan: S[],
  covered: (state: S, id: string, patch: Position[][]) => boolean,
): CoastDetours {
  const states = plan.flatMap((e) => {
    const s = data.states.find(
      (s) => e.start >= s.from && e.start <= s.to && s.theory === e.theory,
    );
    if (!s) return [];
    const patches = Object.fromEntries(
      Object.entries(s.patches ?? {})
        .map(([id, list]) => [
          id,
          list.filter((i) => !covered(e, id, data.patches![i])),
        ])
        .filter(([, list]) => list.length),
    );
    return [
      {
        from: e.start,
        to: e.end,
        ...(e.theory && { theory: e.theory }),
        rows: s.rows,
        patches,
      },
    ];
  });
  return joinParts([{ ...data, states }]);
}
