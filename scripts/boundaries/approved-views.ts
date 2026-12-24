import { strict as assert } from "node:assert";
// Other dates may subdivide a view. Check the approved calendar coverage
// independently of the number of slices and theory variants.
export function zhoushanViews(rows: { start: number; end: number }[]) {
  const spans = [
    [-212, -207],
    [-202, -1],
  ];
  const years = new Set<number>();
  let count = 0;
  for (const { start, end } of rows) {
    if (!spans.some(([a, b]) => start <= b && end >= a)) continue;
    assert(spans.some(([a, b]) => a <= start && start <= end && end <= b));
    for (let y = start; y <= end; y++) years.add(y);
    count++;
  }
  assert.equal(years.size, 208);
  return count;
}
