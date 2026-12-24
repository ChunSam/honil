import { beforeEastern } from "../../src/data/roman-islands.ts";
import type { PolityFeature } from "../../src/data/loader";
import pacific from "../../data-src/east-asia-islands.json" with { type: "json" };
import dongshan from "../../data-src/dongshan-islands.json" with { type: "json" };
const point: Record<number, number[]> = {
  1050: [30.015, 122.08],
  1371: [22.27, 113.94],
  3747: [33.35, 126.45],
  1438: [23.67, 117.42],
};
export function eastContacts(year: number, choices: string[]) {
  const targets = [...pacific.rules, ...dongshan.rules]
    .filter((r) => r.reviewed && r.start <= year && year <= r.end)
    .map((r) => point[r.index]);
  if (choices.includes("goguryeo-south-han"))
    targets.push([42.4, 124], [37.3, 126.96], [40.78, 129.56], [34.45, 126.28]);
  return targets;
}
// The old display used the logical clip directly and had no mask metadata.
export function beforeEastCE(rows: PolityFeature[]) {
  return beforeEastern(rows, Object.keys(point).map(Number)).map((f) =>
    f.properties.theory === "goguryeo-south-han"
      ? { ...f, properties: { ...f.properties } }
      : f,
  );
}
