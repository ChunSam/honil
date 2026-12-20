import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
const read = (f) => JSON.parse(fs.readFileSync(f));
const dir = "coverage/boundaries/4-east-asia/";
const scan = read(dir + "scan.json");
const outer = read(dir + "outer-scan.json");
const prior = read("data-src/later-asian-islands.json");
const templates = [
  ...prior.rules,
  ...read("data-src/insular-japan-islands.json").rules,
  ...read("data-src/archipelago-islands.json").rules,
  ...read("data-src/offshore-islands.json").rules,
];
const rules = [];
const sources = {
  Q319531: "https://www.metmuseum.org/ja/essays/momoyama-period-1573-1615",
  Q205662: "https://www.metmuseum.org/de/toah/ht/09/eaj.html",
};
for (const index of new Set([...scan.map((r) => r[4]), 16, 1055, 3744])) {
  const template =
    templates.find((r) => r.index === index && r.end === 1499) ??
    templates.find((r) => r.index === index && r.end === 999);
  assert(template?.reviewed);
  let last;
  for (const [v, start, end] of scan.filter((r) => r[4] === 3747)) {
    let hits = scan.find((t) => t[0] === v && t[4] === index)?.[6];
    if (!hits)
      hits = outer.find((t) => t.v === v && t.index === index)?.hits ?? [];
    if ([1050, 1371, 1438].includes(index) && start >= 1645 && start < 1687)
      continue;
    if (index === 16) hits = hits.filter((t) => t[0] !== "Q1154406");
    if ([1316, 1057].includes(index) && start >= 1609) {
      assert.equal(hits.length, 0);
      const [owner, row] = scan.find((t) => t[0] === v && t[4] === 3748)[6][0];
      assert.equal(owner, "Q205662");
      hits = [[owner, row, -1]];
    }
    if (hits.length !== 1) continue;
    const [owner, row, j] = hits[0];
    if (index === 3744 && owner !== "Q28025") continue;
    if (index === 1062 && start === 1600) continue;
    assert(Number.isInteger(row));
    if (
      !last ||
      last.owner !== owner ||
      last.end + 1 !== start ||
      (row in last.parts && last.parts[row] !== j)
    ) {
      let source = sources[owner] ?? template.source;
      if (index === 1316 || index === 1057)
        source =
          templates.find((t) => t.index === index && t.id.startsWith("later-"))
            ?.source ?? template.source;
      if (index === 1057)
        source =
          "https://www.city.hirado.nagasaki.jp/kurashi/culture/bunka/kihonkoso/files/6dai6.pdf#page=15";
      if (index === 1371 && owner === "Q8733")
        source =
          "https://www.amo.gov.hk/en/historic-buildings/monuments/outlying-islands/monuments_11/index.html";
      if (index === 1438 && owner === "Q8733")
        source =
          "https://www.fujian.gov.cn/zwgk/ztzl/sxzygwzxsgzx/sdjj/wvjj/202411/t20241108_6563534.htm";
      last = {
        id: "modern-east-" + index + "-" + start,
        index,
        owner,
        start,
        end,
        confidence: 1,
        reviewed: false,
        name_ko: template.name_ko,
        sha256: template.sha256,
        source,
        parts: {},
      };
      rules.push(last);
    }
    last.end = end;
    last.parts[row] = j;
  }
}
const path = "data-src/east-1500-islands.json";
assert(!fs.existsSync(path) || read(path).rules.every((r) => !r.reviewed));
fs.writeFileSync(
  path,
  await format(JSON.stringify({ coast: prior.coast, rules }), {
    parser: "json",
  }),
);
