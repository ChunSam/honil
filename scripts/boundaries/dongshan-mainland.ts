import { strict as assert } from "node:assert";
type Sample = {
  filled: number;
  unfilled?: number;
  exposed?: number;
  maximum?: number;
  coast?: number;
  screen: { dry: number; water: number };
};
// Only the six continuous measures produced by re-clipping this mainland
// window may vary. IDs, duplicate area, water and all other fields are exact.
export function checkMainland(a: Sample, b: Sample) {
  const split = ({
    filled,
    unfilled,
    exposed,
    maximum,
    coast,
    screen: { dry, ...screen },
    ...rest
  }: Sample) => ({
    exact: { ...rest, screen },
    metrics: [filled, unfilled, exposed, maximum, coast, dry],
  });
  const x = split(a),
    y = split(b);
  assert.deepEqual(x.exact, y.exact);
  for (const [i, value] of x.metrics.entries()) {
    const other = y.metrics[i];
    if (value !== other)
      assert(
        typeof value === "number" &&
          typeof other === "number" &&
          Math.abs(value - other) < 2e-12,
      );
  }
}
