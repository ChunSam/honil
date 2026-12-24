export function reviewedIslands<T extends { reviewed?: boolean }>(data: {
  coast: string;
  rules: T[];
}) {
  return { ...data, rules: data.rules.filter((r) => r.reviewed === true) };
}

// Drop unreviewed groups and every outline that only they use.
export function reviewedGroups<
  T extends { reviewed: boolean; spans: { islands: string[] }[] },
>(data: { coast: string; groups: T[]; rings: Record<string, number[][]> }) {
  const groups = data.groups.filter((g) => g.reviewed === true);
  const used = new Set(
    groups.flatMap((g) => g.spans.flatMap((s) => s.islands)),
  );
  const rings = Object.fromEntries(
    Object.entries(data.rings).filter(([id]) => used.has(id)),
  );
  return { ...data, groups, rings };
}
