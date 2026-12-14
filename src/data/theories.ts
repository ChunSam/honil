import type { z } from "zod";
import type { theoryRegistry } from "../../scripts/overlay/validate";
import { isActive } from "./epochs.ts";

export type Theory = z.infer<typeof theoryRegistry>[number];

export function activeGroups(theories: Theory[], year: number) {
  const groups = new Map<string, Theory[]>();
  for (const theory of theories) {
    const rows = groups.get(theory.group);
    if (rows) rows.push(theory);
    else groups.set(theory.group, [theory]);
  }
  return [...groups.values()].filter((group) =>
    group.some((t) => isActive(t.from, t.to, year)),
  );
}

export function effectiveTheory(
  group: Theory[],
  choices: ReadonlyMap<string, string>,
) {
  const id = choices.get(group[0].group);
  return group.find((t) => t.id === id) ?? group.find((t) => t.default)!;
}
