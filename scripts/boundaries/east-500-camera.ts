import { readFileSync } from "node:fs";
import extraNodes from "../../src/data/east-1000-nodes.json" with { type: "json" };
import nodes from "../../src/data/east-500-nodes.json" with { type: "json" };
const read = (name: string) => readFileSync(name, "utf8").trim().split("\n");
const csv = (name: string) =>
  read("docs/review/boundaries/" + name + ".csv")
    .slice(1)
    .map((s) => s.split(","));
const catalog = (file: string) =>
  new Map(
    csv(file).map(([i, a, b, c, d]) => [i, [(+b + +d) / 2, (+a + +c) / 2]]),
  );
const islands = catalog("2-east-asia-census");
const later = catalog("3-east-asia-census");
const additional = csv("east-1000-register");
const applications = csv("east-500-applications");
let inventory: string[] | undefined;
export function medievalContacts(v: number, rows?: number[]) {
  return v >= 188 && v <= 292 ? contacts(v, rows) : [];
}
export function laterContacts(v: number, rows?: number[]) {
  return v >= 293 && v <= 361 ? contacts(v, rows) : [];
}
function contacts(v: number, rows?: number[]) {
  const high = v >= 293;
  const ids = new Set(
    rows ??
      JSON.parse(
        (inventory ??= read("coverage/boundaries/inventory.jsonl"))[v],
      ).output.flatMap((o: number[][]) => o[2]),
  );
  return [
    ...(high
      ? [
          [37, 140.87],
          [35.32, 139.99],
          [34.75, 136.86],
          [33.95, 131.25],
        ]
      : []),
    ...(high ? additional : applications)
      .filter((a) => +a[0] === v)
      .map((a) => (high ? later : islands).get(a[5])!),
    ...(high ? extraNodes : nodes)
      .filter(([a, b]) => ids.has(a) && ids.has(b))
      .map(([, , x, y]) => [y, x]),
  ];
}
