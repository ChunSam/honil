import measures from "../../docs/review/boundaries/funan-measures.json" with { type: "json" };
import nodes from "../../src/data/sea-500-nodes.json" with { type: "json" };
export function seaContacts(v: number) {
  const pairs = measures.filter((r) => r[0] === v);
  const ids = new Set(pairs.flatMap((r) => r.slice(3, 5)));
  const points = nodes
    .filter(([a, b]) => ids.has(a) && ids.has(b))
    .map(([, , x, y]) => [y, x]);
  if (v >= 197 && v <= 210)
    points.push([11.47, 109.05], [12, 108.1], [13.1, 108.34], [11.61, 108.5]);
  if (v >= 280 && v <= 292) points.push([-8.4, 114.55], [-8.45, 115.45]);
  return points;
}
