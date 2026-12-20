export function participants(
  active: ReadonlySet<string>,
  ids: readonly string[],
) {
  const local: string[] = [],
    adjacent: string[] = [];
  for (const id of new Set(ids)) (active.has(id) ? local : adjacent).push(id);
  return { local, adjacent };
}
