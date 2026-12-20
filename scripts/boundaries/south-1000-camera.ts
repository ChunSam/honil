import measures from "../../docs/review/boundaries/kutch-measures.json" with { type: "json" };
import cuts from "../../docs/review/boundaries/south-1000-measures.json" with { type: "json" };
import raw from "../../docs/review/boundaries/south-1000-raw.json" with { type: "json" };
import parts from "../../src/data/south-1000-parts.json" with { type: "json" };
import pandya from "../../docs/review/boundaries/pandya-measures.json" with { type: "json" };
export function southLater(v: number) {
  if (v < 293 || v > 361) return [];
  const points: number[][] = [];
  for (const r of [...measures, ...cuts, ...pandya])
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
  if ([304, 305, 306, 307, 313].includes(v))
    points.push([6.49, 81.66], [8.21, 79.74], [9.55, 80.2]);
  if ([308, 317, 318].includes(v)) points.push([23.825, 68.71]);
  return [...new Map(points.map((p) => [p.join(), p])).values()];
}
