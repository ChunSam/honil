import measures from "../../docs/review/boundaries/south-500-measures.json" with { type: "json" };
import cuts from "../../docs/review/boundaries/south-500-cuts.json" with { type: "json" };
import raw from "../../docs/review/boundaries/south-500-raw.json" with { type: "json" };
import parts from "../../src/data/south-500-parts.json" with { type: "json" };
import nodes from "../../src/data/south-500-nodes.json" with { type: "json" };
export function southContacts(v: number) {
  if (v < 188 || v > 292) return [];
  const points: number[][] = [];
  for (const r of [...measures, ...cuts])
    if (r[0] === v) {
      const [x, y, X, Y] = r[7] as number[];
      points.push([(y + Y) / 2, (x + X) / 2]);
    }
  for (const [a, b, x, y] of parts)
    if (
      raw.some(
        (r) =>
          r[0] === v && r.slice(5, 7).includes(a) && r.slice(5, 7).includes(b),
      )
    )
      points.push([y, x]);
  for (const [a, , x, y] of nodes)
    if (a === 2108 ? v === 205 : v >= 262 && v <= 281) points.push([y, x]);
  if (v <= 289) points.push([9.55, 80.2], [6.1, 80.7]);
  if (v >= 278 && v <= 282)
    points.push([24.074291271199037, 92.14620024421157]);
  if (v >= 288) points.push([25.16, 78.9]);
  return [...new Map(points.map((p) => [p.join(), p])).values()];
}
