import fs from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
import assert from "node:assert/strict";
import { detailedLand } from "../build-land.ts";
import old from "../../data-src/maltese-islands.json" with { type: "json" };
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const index = 772;
assert.equal(land[index].length, 1);
const ring = land[index][0];
const rule = {
  id: "cozumel-1450",
  index,
  owner: "Q28567",
  start: 1450,
  end: 1499,
  parts: { 6899: 1 },
  reviewed: false,
  confidence: 1,
  name_ko: "코수멜",
  source: "https://www.inah.gob.mx/zonas/zona-arqueologica-san-gervasio",
  sha256: createHash("sha256").update(JSON.stringify(ring)).digest("hex"),
  ring,
};
fs.writeFileSync(
  "data-src/cozumel-islands.json",
  await format(JSON.stringify({ coast: old.coast, rules: [rule] }), {
    parser: "json",
  }),
  { flag: "wx" },
);
