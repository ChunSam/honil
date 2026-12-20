import { beforeLanka } from "../../src/data/roman-islands.ts";
import type { PolityFeature } from "../../src/data/loader";
import { withoutSouthRepairs } from "../../src/data/display-cuts.ts";
export function beforeSouthCE(rows: PolityFeature[]) {
  return withoutSouthRepairs(beforeLanka(rows));
}
