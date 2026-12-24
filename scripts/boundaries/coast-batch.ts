import { studyKeys, freezeScope } from "./batch-scope.ts";
import { southAmericaKey } from "./south-america.ts";
// Run one coastal audit and its country ledger. Keep review gates separate.
import process from "node:process";
import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { batchArgs } from "./batch-args.ts";
import { auditRegion } from "./regional.ts";
import { europeKey } from "./europe.ts";
import { africaKey } from "./africa.ts";
import { americaKey } from "./america.ts";
import { southKey } from "./south.ts";
import { centralKey } from "./central.ts";
import { westKey } from "./west.ts";

const { zone, name } = batchArgs(process.argv);
const era = Number(name.split("-")[0]);
const jobs: Record<
  number,
  [Parameters<typeof auditRegion>[2], Parameters<typeof auditRegion>[3]]
> = {
  0: [[96, 17, 153, 58], studyKeys[0]],
  1: [[88, -16, 146, 29], studyKeys[1]],
  2: [[55, -2, 105, 42], southKey],
  3: [[39, 34, 181, 75], centralKey],
  4: [[20, 6, 66, 49], westKey],
  5: [[-16, 30, 52, 76], europeKey],
  6: [[-30, -40, 62, 38], africaKey],
  8: [[-117, -58, -28, 14], southAmericaKey],
  10: [
    [-180, -90, 180, 90],
    (id, j, _dates, x, y) =>
      [id, j, y < 0 ? "south" : x < 0 ? "west" : "east"].join("-"),
  ],
  7: [[-179, 6, -29, 72], americaKey],
};
assert(era >= 2 && jobs[zone], "Missing regional extent");
assert(
  !existsSync("docs/review/boundaries/" + name + ".json"),
  "Use a separate replay for existing audits",
);
process.argv.push("--quiet-audit");
if (era >= 3) await freezeScope(era, zone);
await auditRegion(era, zone, ...jobs[zone]);
const { regionalLedger } = await import("./regional-ledger.ts");
await regionalLedger(name);
