import fs from "node:fs";
import assert from "node:assert/strict";
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-east-asia/scan.json"),
);
const templates = [
  "goryeo",
  "medieval",
  "southern",
  "japan",
  "jeju",
  "archipelago",
  "offshore",
].map((n) => JSON.parse(fs.readFileSync("data-src/" + n + "-islands.json")));
const rules = [];
const joseon = {
  3386: "E0001872",
  1065: "E0012272",
  1061: "E0054634",
  1067: "E0001507",
  3747: "E0012140",
};
for (const { id, index, name_ko, source, sha256 } of templates
  .flatMap((t) => t.rules)
  .filter((r) => r.end === 999)) {
  let last;
  for (const [, start, end, , , , hits] of scan.filter((a) => a[4] === index)) {
    assert(hits.length <= 1);
    let [owner, row, j] = hits[0] ?? [];
    if (!owner) {
      if (index in joseon && index !== 3747) {
        if (end <= 1009) [owner, row] = ["Q28208", "goryeo-996"];
        else if (start >= 1392 && end <= 1408)
          [owner, row] = ["Q28179", "joseon-1392"];
        else if (start >= 1449 && end <= 1454)
          [owner, row] = ["Q28179", "joseon-1449"];
      } else if (end <= 1187)
        [owner, row] = ["Q193292", start < 1094 ? 2907 : 4547];
      else if ([1316, 1057].includes(index)) {
        if (end <= 1332)
          [owner, row] = ["Q736839", start === 1188 ? 4935 : 4996];
        else if (start >= 1344 && end <= 1467)
          [owner, row] = ["Q1154406", start < 1459 ? 6127 : 7028];
      }
      j = -1;
    }
    if (!owner) continue;
    if (
      index === 3747 &&
      !(end <= 1098 || (start >= 1409 && typeof row === "number"))
    )
      continue;
    if (index in joseon && !["Q28208", "Q28179", "Q28057"].includes(owner))
      continue;
    if (
      [1050, 1371, 1438].includes(index) &&
      !["Q7462", "Q9903"].includes(owner)
    )
      continue;
    if (
      !last ||
      last.owner !== owner ||
      last.end !== start - 1 ||
      (Object.hasOwn(last.parts, row) && last.parts[row] !== j) ||
      (j === -1) !== (Object.values(last.parts)[0] === -1)
    ) {
      last = {
        id: "later-" + start + "-" + id.split("-").slice(2).join("-"),
        owner,
        start,
        end,
        confidence: 1,
        reviewed: false,
        parts: {},
        index,
        sha256,
        name_ko,
        source:
          owner === "Q28179"
            ? "https://encykorea.aks.ac.kr/Article/" + joseon[index]
            : source,
      };
      rules.push(last);
    }
    last.end = end;
    last.parts[row] = j;
  }
}
assert.equal(new Set(rules.map((r) => r.id)).size, rules.length);
fs.writeFileSync(
  "docs/review/boundaries/east-1000-draft.json",
  JSON.stringify({ coast: templates[0].coast, rules }),
);
