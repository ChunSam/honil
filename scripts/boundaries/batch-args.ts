import { strict as assert } from "node:assert";
import { zones } from "./batches.ts";
export function batchArgs(args: string[]) {
  const flags = args.filter((a) => a.startsWith("--batch") || a === "--south");
  assert(flags.length <= 1);
  const value =
    flags[0] === "--south" ? "--batch=0,2" : (flags[0] ?? "--batch=0,1");
  assert(/^--batch=[0-7],(10|[0-9])$/.test(value));
  const [era, zone] = value.slice(8).split(",").map(Number);
  const replay = args.includes("--island-replay");
  if (args.includes("--ryukyu-replay")) {
    assert(
      !replay &&
        era === 4 &&
        zone === 0 &&
        !args.includes("--atlantic-replay") &&
        !args.includes("--aegean-replay"),
    );
    return { name: "4-east-asia-ryukyu", zone };
  }
  if (args.includes("--atlantic-replay")) {
    assert(
      !replay && era === 3 && zone === 6 && !args.includes("--aegean-replay"),
    );
    return { name: "3-africa-atlantic", zone };
  }
  if (args.includes("--aegean-replay")) {
    assert(!replay && era === 3 && zone === 4);
    return { name: "3-west-asia-aegean", zone };
  }
  if (replay)
    assert(
      (era === 2 && [4, 5, 6].includes(zone)) ||
        (era === 3 && [5, 6, 7].includes(zone)) ||
        (era === 4 && zone === 0),
    );
  return { name: era + "-" + zones[zone] + (replay ? "-replay" : ""), zone };
}
