import greek from "../../data-src/greek-islands.json" with { type: "json" };
import islands from "../../data-src/italian-balearic-islands.json" with { type: "json" };
import mainland from "../../data-src/italian-peninsula.json" with { type: "json" };
import { readFileSync } from "node:fs";
import { toPolities } from "../../src/data/loader.ts";
const burgundy = toPolities(
  JSON.parse(readFileSync("public/data/base/443.topojson", "utf8")),
).find((f) => f.properties.row === 1676)!;
export function masks(start: number) {
  const active: { ring: number[][] }[] = [
    ...greek.rules,
    ...islands.rules,
    ...mainland.rules,
  ].filter((r) => r.reviewed && r.start <= start && r.end >= start);
  if (start >= 443 && start <= 450)
    active.push({
      ring: burgundy.geometry.coordinates.flat(
        burgundy.geometry.type === "Polygon" ? 1 : 2,
      ) as number[][],
    });
  return active;
}
