import type { Names } from "../src/data/names.ts";

const methods = [
  "kowiki",
  "encykorea",
  "history-go-kr",
  "textbook-convention",
  "transliteration",
] as const;
export type ManualName = {
  id: string;
  en: string;
  ko: string;
  kind: "override" | "missing";
  method: (typeof methods)[number];
  source: string;
  note?: string;
};

export function mergeNames(
  base: Names,
  entries: unknown,
  ids: ReadonlySet<string>,
) {
  if (!Array.isArray(entries)) throw new Error("Expected a manual name array");
  const names = { ...base };
  const seen = new Set<string>();
  for (const entry of entries) {
    const { id, en, ko, kind, method, source, note } = entry;
    if (!ids.has(id)) throw new Error("Unknown polity: " + id);
    if (seen.has(id)) throw new Error("Duplicate manual name: " + id);
    if (
      typeof ko !== "string" ||
      !ko.trim() ||
      typeof en !== "string" ||
      !en.trim()
    )
      throw new Error("Empty name: " + id);
    if (kind !== "override" && kind !== "missing")
      throw new Error("Unknown kind: " + id);
    if (!methods.includes(method)) throw new Error("Unknown method: " + id);
    if (
      typeof source !== "string" ||
      !/^https?:\/\//i.test(source) ||
      !URL.canParse(source)
    )
      throw new Error("Invalid source: " + id);
    if (
      method === "transliteration" &&
      (typeof note !== "string" || !note.includes("외래어 표기법"))
    )
      throw new Error("Missing transliteration rule: " + id);
    seen.add(id);
    names[id] = ko.trim();
  }
  return names;
}

type Span = { id: string; from: number; to: number };
const reserved = new Map([
  ["북한", "Q423"],
  ["남한", "Q884"],
  ["한국", "Q884"],
  ["조선", "Q28179"],
]);

export function ambiguities(names: Names, spans: Span[]) {
  const groups = new Map<string, Map<string, Span[]>>();
  for (const span of spans) {
    if (!Object.hasOwn(names, span.id)) continue;
    const ko = names[span.id];
    const group = groups.get(ko) ?? new Map<string, Span[]>();
    const periods = group.get(span.id) ?? [];
    periods.push(span);
    group.set(span.id, periods);
    groups.set(ko, group);
  }
  const issues: { ko: string; ids: string[] }[] = [];
  for (const [ko, group] of groups) {
    const allowed = reserved.get(ko);
    for (const [id, periods] of group) {
      if (allowed && allowed !== id) issues.push({ ko, ids: [id] });
      for (const [other, others] of group) {
        if (
          id < other &&
          periods.some((a) =>
            others.some((b) => a.from <= b.to && b.from <= a.to),
          )
        )
          issues.push({ ko, ids: [id, other] });
      }
    }
  }
  return issues;
}

export function largestActive(
  rows: (Span & { area: number })[],
  year: number,
  limit: number,
) {
  const active = new Map<string, number>();
  for (const { id, from, to, area } of rows) {
    if (from <= year && year <= to)
      active.set(id, Math.max(active.get(id) ?? 0, area));
  }
  return [...active]
    .map(([id, area]) => ({ id, area }))
    .sort((a, b) => b.area - a.area || a.id.localeCompare(b.id))
    .slice(0, limit);
}
