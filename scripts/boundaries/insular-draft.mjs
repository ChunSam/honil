import { detailedLand, landSource } from "../build-land.ts";
import { createHash } from "node:crypto";
import fs from "node:fs";
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const met = "https://www.metmuseum.org/es/toah/ht/07/eaj",
  mu =
    "https://www.cambridge.org/core/books/abs/cambridge-history-of-japan/muromachi-local-government-shugo-and-kokujin/2C7AE60F634305049BE5683C5155B229",
  goto =
    "https://www.city.goto.nagasaki.jp/s009/010/030/020/020/2chousahisaka2-2.3.pdf#page=6";
const rules = [
  [16, 1000, 1187, "Q193292", { 2907: 0, 4547: 0 }, met],
  [16, 1188, 1332, "Q736839", { 4935: 7, 4996: 8 }, met],
  [16, 1333, 1343, "Q826021", { 6018: 8 }, met],
  [16, 1344, 1467, "Q1154406", { 6127: 8, 7028: 8 }, mu],
  [16, 1468, 1499, "Q204023", { 7113: 7, 7341: 7 }, mu],
  [1055, 1385, 1467, "Q1154406", { 6127: 3, 7028: 2 }, goto],
  [1055, 1468, 1499, "Q204023", { 7113: 3, 7341: 2 }, goto],
  [
    3744,
    1429,
    1499,
    "Q28025",
    { 6770: 0, 7334: 1 },
    "https://www.pref.okinawa.jp/kyoiku/kodomo/1002705/1002706.html",
  ],
].map(([index, start, end, owner, parts, source]) => ({
  id: "insular-" + index + "-" + start,
  index,
  start,
  end,
  owner,
  parts,
  source,
  confidence: 1,
  reviewed: false,
  name_ko: { 16: "혼슈 해안", 1055: "후쿠에섬", 3744: "오키나와 본섬" }[index],
  sha256: createHash("sha256")
    .update(JSON.stringify(land[index][0]))
    .digest("hex"),
}));
const masks = Object.fromEntries(rules.map((r) => [r.index, land[r.index][0]]));
fs.writeFileSync(
  "docs/review/boundaries/insular-draft.json",
  JSON.stringify({ coast: landSource, rules, masks }) + "\n",
);
