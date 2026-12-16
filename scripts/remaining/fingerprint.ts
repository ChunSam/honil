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
// Hash the inputs of the shipped epochs, not their bytes. The macOS and Linux
// builds store 10 of 506 epochs differently (compared 2026-12-15: same rows,
// symmetric difference 0.000 km²), so a byte hash fails on CI.
// Any change to the pinned source, the epoch build, its geometry libraries,
// overlays or theories means npm run audit:slivers must be run again.
const inputs = [
  "scripts/fetch-cliopatria.ts",
  "scripts/build-epochs.ts",
  "scripts/shared-borders.ts",
  "data-src/border-vertices.json",
  "scripts/groups.ts",
  "scripts/polity-id.ts",
  "data-src/theories.json",
];
export function fingerprint(pairs: number[][]) {
  const hash = createHash("sha256").update(JSON.stringify(pairs));
  const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
  for (const name of ["mapshaper", "polygon-clipping"])
    hash.update(name + "@" + packages["node_modules/" + name].version + "\0");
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
