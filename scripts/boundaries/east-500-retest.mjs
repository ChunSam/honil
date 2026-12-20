import process from "node:process";
import { readFileSync, writeFileSync, mkdirSync, linkSync } from "node:fs";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
const out = "coverage/boundaries/2-east-asia/screens/",
  test = "coverage/boundaries/east-500-stroke/screens/";
const read = (f) => JSON.parse(readFileSync(f));
const hash = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
const base = out + "pre-stroke/index.json";
const targets = read(base).filter((r) => [289, 290, 292].includes(r.v));
mkdirSync(test, { recursive: true });
writeFileSync(test + "index.json", JSON.stringify(targets));
if (import.meta.main && process.argv.includes("--join")) {
  const dir = out + hash(base) + "/",
    other = test + hash(test + "index.json") + "/";
  const current = read(base).map((r) => ({ ...r, strokeVersion: 2 }));
  writeFileSync(out + "index.json", JSON.stringify(current));
  const folder = out + hash(out + "index.json") + "/";
  mkdirSync(folder);
  let changed = 0;
  for (const { v, frames } of current) {
    const use = targets.some((r) => r.v === v);
    for (const mode of ["old", "new"])
      for (let i = 0; i < frames.length; i++) {
        const f = [v, mode, i].join("-") + ".jpg";
        if (use && hash(dir + f) !== hash(other + f)) {
          assert.equal(mode, "new");
          changed++;
        }
        linkSync((use ? other : dir) + f, folder + f);
      }
  }
  assert.equal(changed, 268);
}
