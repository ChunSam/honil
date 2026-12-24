export function reviewedIslands<T extends { reviewed?: boolean }>(data: {
  coast: string;
  rules: T[];
}) {
  return { ...data, rules: data.rules.filter((r) => r.reviewed === true) };
}

type Groups<T> = {
  coast: string;
  groups: T[];
  rings: Record<string, number[][]>;
};
type Spans = { spans: { islands: string[] }[] };
// Keep some groups and only the outlines that they use.
export function pickGroups<T extends Spans>(
  data: Groups<T>,
  keep: (group: T) => boolean,
) {
  const groups = data.groups.filter(keep);
  const used = new Set(
    groups.flatMap((g) => g.spans.flatMap((s) => s.islands)),
  );
  const rings = Object.fromEntries(
    Object.entries(data.rings).filter(([id]) => used.has(id)),
  );
  return { ...data, groups, rings };
}
export const reviewedGroups = <T extends Spans & { reviewed: boolean }>(
  data: Groups<T>,
) => pickGroups(data, (g) => g.reviewed === true);
