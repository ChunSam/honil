import { detailedLand, landSource } from "../build-land.ts";
import { createHash } from "node:crypto";
import fs from "node:fs";
import assert from "node:assert/strict";
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-southeast-asia/outer-scan.json"),
);
const sources = [
  "https://whc.unesco.org/uploads/nominations/1194rev.pdf#page=103",
  "https://ejournal.brin.go.id/berkalaarkeologi/article/download/4622/3391#page=4",
  "https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web2476/site/attach/0/%E4%B8%AD%E5%9B%BD%E8%BE%B9%E7%96%86%E5%9C%B0%E7%90%86%EF%BC%88%E6%B5%B7%E7%96%86%EF%BC%89.pdf#page=133",
  "https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web2476/site/attach/0/%E4%B8%AD%E5%9B%BD%E8%BE%B9%E7%96%86%E9%80%9A%E5%8F%B2%E4%B8%9B%E4%B9%A6%C2%B7%E4%B8%AD%E5%9B%BD%E6%B5%B7%E7%96%86%E9%80%9A%E5%8F%B2.pdf#page=307",
];
const rules = [];
for (const index of [6797, 3891]) {
  let last;
  for (const { start, end, hits } of scan.filter((a) => a.index === index)) {
    assert.equal(hits.length, 1);
    const [[owner, row, j]] = hits;
    if (owner === "Q12491034") continue;
    if (
      last?.owner !== owner ||
      last.end + 1 !== start ||
      (row in last.parts && last.parts[row] !== j)
    ) {
      last = {
        id: "maritime-" + index + "-" + start,
        index,
        start,
        end,
        owner,
        parts: {},
        source:
          sources[
            index === 6797 ? (start >= 1285 ? 1 : 0) : owner === "Q9903" ? 3 : 2
          ],
        confidence: 1,
        reviewed: false,
        name_ko: index === 6797 ? "발리 본섬" : "하이난 본섬 해안",
        sha256: createHash("sha256")
          .update(JSON.stringify(land[index][0]))
          .digest("hex"),
      };
      rules.push(last);
    }
    last.end = end;
    last.parts[row] = j;
  }
}
const masks = { 3891: land[3891][0], 6797: land[6797][0] };
fs.writeFileSync(
  "docs/review/boundaries/sea-1000-draft.json",
  JSON.stringify({ coast: landSource, rules, masks }) + "\n",
);
