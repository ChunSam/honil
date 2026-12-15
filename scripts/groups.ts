import type { PolityFeature } from "../src/data/loader.ts";
import { remainder } from "../src/data/groups.ts";

export type Links = { Components?: string; MemberOf?: string };
const names = (s?: string) => s?.split(";").filter(Boolean) ?? [];

// Only active POLITY rows participate. Parentheses are part of the exact name.
export function prepareGroups(
  rows: PolityFeature[],
  links: Links[],
  warn: (message: string) => void,
) {
  const byName = new Map<string, PolityFeature[]>();
  const children = new Map<PolityFeature, Set<PolityFeature>>();
  const parents = new Map<PolityFeature, Set<PolityFeature>>();
  for (const f of rows) {
    const p = f.properties;
    const list = byName.get(p.name) ?? [];
    list.push(f);
    byName.set(p.name, list);
    if (links[p.row!].Components || /^\(.*\)$/.test(p.name))
      children.set(f, new Set());
  }
  for (const f of rows) {
    const p = f.properties;
    const link = links[p.row!];
    for (const field of ["Components", "MemberOf"] as const) {
      for (const name of names(link[field])) {
        const matches = byName.get(name) ?? [];
        if (!matches.length)
          warn("missing " + p.name + " " + field + " " + name);
        if (matches.length > 1) warn("ambiguous " + p.name + " " + name);
        for (const other of matches) {
          const [g, m] = field === "Components" ? [f, other] : [other, f];
          if (!children.has(g)) children.set(g, new Set());
          if (
            !names(
              links[other.properties.row!][
                field === "Components" ? "MemberOf" : "Components"
              ],
            ).includes(p.name)
          )
            warn("mismatch " + p.name + " " + name);
          children.get(g)!.add(m);
          const set = parents.get(m) ?? new Set();
          set.add(g);
          parents.set(m, set);
        }
      }
    }
  }
  for (const [m, set] of parents)
    if (set.size > 1) warn("multiple parents " + m.properties.name);
  const path = new Set<PolityFeature>(),
    done = new Set<PolityFeature>(),
    cycles = new Set<PolityFeature>();
  function visit(g: PolityFeature) {
    if (done.has(g) || !children.has(g)) return;
    if (path.has(g)) {
      warn("cycle " + g.properties.name);
      const chain = [...path];
      for (const f of chain.slice(chain.indexOf(g))) cycles.add(f);
      return;
    }
    path.add(g);
    const members = [...children.get(g)!];
    for (const m of members) visit(m);
    path.delete(g);
    done.add(g);
    if (!members.length) {
      warn("missing members " + g.properties.name);
      return;
    }
    if (cycles.has(g)) return;
    const residual = remainder(g, members, warn);
    g.properties.group = {
      members: members.map((m) => m.properties.row!),
      residual,
    };
  }
  for (const g of children.keys()) visit(g);
}
