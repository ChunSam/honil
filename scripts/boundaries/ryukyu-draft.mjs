import { detailedLand, landSource } from "../build-land.ts";
import { existsSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const path = "data-src/ryukyu-islands.json";
assert(!existsSync(path));
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const rules = [
  [7563, 1521, 1525, 3, [1047, 3744]],
  [7605, 1526, 1571, 4, [1044, 1047, 3744]],
  [8149, 1600, 1601, 15, [1044, 1047, 3744, 3745]],
  [8194, 1602, 1608, 15, [1044, 1047, 3744, 3745]],
].map(([row, start, end, count, indices]) => ({
  id: "ryukyu-" + row,
  row,
  start,
  end,
  count,
  indices,
  owner: start < 1600 ? "Q4401247" : "Q205662",
  confidence: 1,
  reviewed: false,
  source:
    "https://www.mofa.go.jp/mofaj/gaiko/summit/ko_2000/outline/jp/okinawa/oki0301.html",
}));
writeFileSync(
  path,
  JSON.stringify({
    coast: landSource,
    rules,
    parts: Object.fromEntries(rules.at(-1).indices.map((i) => [i, land[i]])),
  }),
);
