import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
const bundle = readdirSync("dist/assets")
  .filter((s) => s.endsWith(".js"))
  .map((f) => readFileSync("dist/assets/" + f, "utf8"))
  .join("\n");
// Not recipes: it only lists places where the coast fit keeps the source, so
// it has no review state. Any other file without rules stops the check.
const notRecipes = ["held-islands.json"];
let approved = 0,
  draft = 0;
for (const file of readdirSync("data-src").filter(
  (s) =>
    (s.endsWith("-islands.json") && !notRecipes.includes(s)) ||
    s === "medieval-anatolian-peninsula.json" ||
    s === "anatolian-peninsula.json" ||
    s === "medieval-italian-peninsula.json" ||
    s === "iberian-peninsula.json" ||
    s === "italian-peninsula.json" ||
    s === "european-contacts.json" ||
    s === "coastal-pockets.json" ||
    s === "display-cuts.json" ||
    s === "display-omissions.json",
)) {
  const data = JSON.parse(readFileSync("data-src/" + file, "utf8"));
  for (const rule of Array.isArray(data) ? data : data.rules) {
    assert.equal(
      [String.fromCharCode(96), '"', "'"].some((q) =>
        bundle.includes(q + rule.id + q),
      ),
      rule.reviewed === true,
      rule.id,
    );
    if (rule.reviewed) approved++;
    else draft++;
  }
}
assert(approved > 0);
console.log({ approved, draft });
