import fs from "node:fs";
import assert from "node:assert/strict";
import source from "../../data-src/maltese-islands.json" with { type: "json" };
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/2-africa/scan.json"),
);
const rows = scan.filter((a) => a[4] === 880 && a[1] >= 536 && a[2] <= 869);
assert.equal(rows.length, 69);
const rules = source.rules.map((r) => ({
  ...r,
  id: r.index === 880 ? "byzantine-malta-536" : "byzantine-gozo-536",
  start: 536,
  end: 869,
  owner: "Q12544",
  confidence: 1,
  reviewed: false,
  source:
    r.index === 880
      ? "https://www.um.edu.mt/courses/studyunit/HST1053"
      : "https://www.um.edu.mt/library/oar/bitstream/123456789/76567/1/A_focus_on_Gozo_1997.pdf#page=131",
  parts: Object.fromEntries(
    rows.map((a) => {
      assert.equal(a[6].length, 1);
      const [[id, row, j]] = a[6];
      assert.equal(id, "Q12544");
      return [row, r.index === 880 ? j : -1];
    }),
  ),
}));
fs.writeFileSync(
  "docs/review/boundaries/africa-500-draft.json",
  JSON.stringify({ ...source, rules }),
);
