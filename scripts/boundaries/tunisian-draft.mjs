import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { detailedLand } from "../build-land.ts";
import maltese from "../../data-src/maltese-islands.json" with { type: "json" };
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const rules = [
  [878, "djerba", "제르바섬"],
  [1787, "gharbi", "가르비섬"],
  [3280, "chergui", "셰르기섬"],
].map(([index, key, name_ko]) => {
  const [ring] = land[index];
  assert.equal(land[index].length, 1);
  const { owner, start, end, parts } = maltese.rules[1];
  assert(Object.values(parts).every((j) => j === -1));
  return {
    id: "empire-" + key + "-ce",
    owner,
    start,
    end,
    confidence: 1,
    reviewed: false,
    parts,
    name_ko,
    source:
      index === 878
        ? "https://epub.ub.uni-muenchen.de/59056/1/59056.pdf#page=1"
        : "https://initiative-pim.org/web/wp-content/uploads/2025/03/Medail-F.-et-al_2015_Kerkennah_Flore-et-vegetation-des-iles-et-ilots-satellites-de-larchipel-des-Kerkennah.pdf#page=17",
    index,
    sha256: createHash("sha256").update(JSON.stringify(ring)).digest("hex"),
    ring,
  };
});
writeFileSync(
  "docs/review/boundaries/tunisian-draft.json",
  JSON.stringify({ coast: maltese.coast, rules }),
);
