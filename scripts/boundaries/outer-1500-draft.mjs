import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { detailedLand, landSource } from "../build-land.ts";
import { format } from "prettier";
const path = "data-src/outer-1500-islands.json";
assert(
  !fs.existsSync(path) ||
    JSON.parse(fs.readFileSync(path)).rules.every((r) => !r.reviewed),
);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const sources = {
  346: ["나가시마", "https://www.town.nagashima.lg.jp/town/to0009/"],
  348: [
    "오미시마",
    "https://www.i-manabi.jp/system/regionals/regionals/ecode%3A2/33/view/4760",
  ],
  349: [
    "거금도",
    "https://digital.khs.go.kr/heri/heriDetail.do?ctptNo=2333602060000&ctptUid=13898859736908806029",
  ],
  677: [
    "위환섬",
    "https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3202/site/attach/0/659c8aa947464f5a9cf228707255e97b.pdf#page=137",
  ],
  1048: [
    "하이탄섬",
    "https://mzt.fj.gov.cn/gk/wpldq/202608/t20260817_7200242.htm",
  ],
  1047: [
    "미야코섬",
    "https://www.mofa.go.jp/mofaj/gaiko/summit/ko_2000/outline/jp/okinawa/oki0301.html",
  ],
};
const masks = {},
  rules = [];
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/4-east-asia/outer-scan.json"),
);
for (const [k, [name_ko, source]] of Object.entries(sources)) {
  const index = Number(k);
  let last;
  for (const { hits, start, end } of scan.filter((t) => t.index === index)) {
    assert.equal(hits.length, 1);
    const [[owner, row, j]] = hits;
    if (index === 1047 && owner !== "Q28025") continue;
    if (index === 677 && (start < 1728 || owner !== "Q8733")) continue;
    if (index === 1048 && (start < 1687 || owner !== "Q8733")) continue;
    if (index === 348 && start < 1602) continue;
    if (index === 346 && start < 1572) continue;
    if (!last || last.owner !== owner || last.end + 1 !== start) {
      assert.equal(land[index].length, 1);
      masks[k] = land[index][0];
      last = {
        id: "outer-east-" + index + "-" + start,
        index,
        owner,
        start,
        end,
        confidence: 1,
        reviewed: false,
        name_ko,
        source,
        sha256: createHash("sha256")
          .update(JSON.stringify(masks[k]))
          .digest("hex"),
        parts: {},
      };
      rules.push(last);
    }
    if (row in last.parts) assert.equal(last.parts[row], j);
    last.parts[row] = j;
    last.end = end;
  }
}
for (const [index, name_ko, start, end, parts] of [
  [1044, "이리오모테섬", 1572, 1599, { 7984: 0 }],
  [3745, "아마미오시마", 1572, 1599, { 7984: 3 }],
  [3379, "가케로마섬", 1572, 1599, { 7984: 3 }],
  [3379, "가케로마섬", 1600, 1608, { "ryukyu-8149": -1, "ryukyu-8194": -1 }],
]) {
  masks[index] = land[index][0];
  rules.push({
    id: "outer-east-" + index + "-" + start,
    index,
    name_ko,
    start,
    end,
    parts,
    owner: "Q28025",
    source: sources[1047][1],
    confidence: 1,
    reviewed: false,
    sha256: createHash("sha256")
      .update(JSON.stringify(masks[index]))
      .digest("hex"),
  });
}
fs.writeFileSync(
  path,
  await format(JSON.stringify({ coast: landSource, rules, masks }), {
    parser: "json",
  }),
);
