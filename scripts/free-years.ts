// The spans of start to end that none of the taken spans covers. Both ends
// inclusive.
export function freeYears(
  start: number,
  end: number,
  taken: [number, number][],
): [number, number][] {
  let free: [number, number][] = [[start, end]];
  for (const [a, b] of taken)
    free = free.flatMap(([s, e]): [number, number][] =>
      b < s || a > e
        ? [[s, e]]
        : [
            ...(a > s ? [[s, a - 1] as [number, number]] : []),
            ...(b < e ? [[b + 1, e] as [number, number]] : []),
          ],
    );
  return free;
}
