import process from "node:process";
import { auditRegion } from "./regional.ts";
import { westKey } from "./west.ts";
await auditRegion(
  2,
  4,
  [20, 6, 66, 49],
  westKey,
  process.argv.includes("--replay") ? "-replay" : "",
);
