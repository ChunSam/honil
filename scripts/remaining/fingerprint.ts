import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { runtimeOverlays } from "../../src/data/merge.ts";
import type { Theory } from "../../src/data/theories.ts";

const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
export const epochs = (): { start: number; end: number; file: string }[] =>
  read("base/epochs.json");
export const overlays = () =>
  runtimeOverlays(read("overlay/east-asia.geojson").features, false);
export const theories = (): Theory[] => read("theories.json");
// Hash the inputs of the shipped epochs, not their bytes: mapshaper output
// differs in the last float digits between macOS and the Linux CI runner.
// Any change to the pinned source, the epoch build, overlays or theories
// means npm run audit:slivers must be run again.
const inputs = [
  "scripts/fetch-cliopatria.ts",
  "scripts/build-epochs.ts",
  "scripts/groups.ts",
  "scripts/polity-id.ts",
  "data-src/theories.json",
];
export function fingerprint(pairs: number[][]) {
  const hash = createHash("sha256").update(JSON.stringify(pairs));
  const overlayDir = "data-src/overlay/";
  const recipes = readdirSync(overlayDir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => overlayDir + f);
  for (const file of [...inputs, ...recipes])
    hash.update(
      file + "\0" + readFileSync(file, "utf8").replace(/\r\n/g, "\n"),
    );
  return hash.digest("hex");
}
