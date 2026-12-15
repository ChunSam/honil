import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { runtimeOverlays } from "../../src/data/merge.ts";
import type { Theory } from "../../src/data/theories.ts";

const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
export const epochs = (): { start: number; end: number; file: string }[] =>
  read("base/epochs.json");
export const overlays = () =>
  runtimeOverlays(read("overlay/east-asia.geojson").features, false);
export const theories = (): Theory[] => read("theories.json");
export function fingerprint(pairs: number[][]) {
  const list = epochs();
  const hash = createHash("sha256").update(
    JSON.stringify([pairs, list, overlays(), theories()]),
  );
  for (const { file } of list)
    hash.update(readFileSync("public/data/base/" + file));
  return hash.digest("hex");
}
