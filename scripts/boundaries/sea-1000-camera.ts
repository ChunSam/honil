import nodes from "../../src/data/sea-1000-nodes.json" with { type: "json" };
import maritime from "../../data-src/maritime-islands.json" with { type: "json" };
import { readFileSync } from "node:fs";
const rows = readFileSync(
  "docs/review/boundaries/sea-1000-applications.csv",
  "utf8",
)
  .trim()
  .split("\n")
  .slice(1)
  .map((r) => r.split(","));
export function maritimeContacts(v: number) {
  const a = rows
    .filter((r) => Number(r[0]) === v)
    .flatMap((r) =>
      maritime.rules.find((t) => t.id === r[3])?.index === 6797
        ? [
            [-8.4, 114.55],
            [-8.45, 115.45],
          ]
        : [
            [19.5, 109.7],
            [18.5, 109.5],
          ],
    );
  if (v >= 293 && v <= 301) a.push(...nodes.map(([, , x, y]) => [y, x]));
  if (v === 301) a.push([19.1, 94.83]);
  return a;
}
