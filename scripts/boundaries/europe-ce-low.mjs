import assert from "node:assert/strict";
import fs from "node:fs";
import jpeg from "jpeg-js";
import { createHash } from "node:crypto";
import { masks } from "./europe-ce-masks.ts";
const dir = "coverage/boundaries/1-europe/screens/";
const raw = fs.readFileSync(dir + "index.json");
const views = JSON.parse(raw);
const folder = dir + createHash("sha256").update(raw).digest("hex") + "/";
const low = [];
const outside = JSON.parse(
  fs.readFileSync("docs/review/boundaries/europe-ce-pixels.json"),
).outside;
for (const [v, i, a, b, n] of JSON.parse(
  fs.readFileSync(dir + "comparisons.json"),
)) {
  const { frames, start } = views.find((r) => r.v === v);
  const [y, x, h] = frames[i];
  if (
    a === b ||
    (n &&
      !outside.some(
        ([id, lon, lat, z]) => id === v && lon === x && lat === y && h === z,
      ))
  )
    continue;
  const c = Math.PI / 180,
    w = y * c;
  const boxes = masks(start).map((r) => {
    const pts = r.ring.map(([lon, lat]) => {
      const t = (lon - x) * c,
        u = lat * c,
        k =
          192 /
          Math.tan(25 * c) /
          ((1 + h) / 1.0005 -
            Math.sin(u) * Math.sin(w) -
            Math.cos(u) * Math.cos(w) * Math.cos(t));
      return [
        192 + k * Math.cos(u) * Math.sin(t),
        192 -
          k *
            (Math.cos(w) * Math.sin(u) -
              Math.sin(w) * Math.cos(u) * Math.cos(t)),
      ];
    });
    return [0, 1].map((k) => [
      Math.min(...pts.map((p) => p[k])) - 1,
      Math.max(...pts.map((p) => p[k])) + 1,
    ]);
  });
  const [old, current] = ["old", "new"].map(
    (m) =>
      jpeg.decode(fs.readFileSync(folder + v + "-" + m + "-" + i + ".jpg"))
        .data,
  );
  let max = 0,
    channels = 0;
  for (let j = 0; j < old.length; j++)
    if (old[j] !== current[j]) {
      channels++;
      max = Math.max(max, Math.abs(old[j] - current[j]));
    }
  assert.equal(max > 40, Boolean(n));
  low.push([v, i, channels, max, frames[i], boxes]);
}
assert.equal(low.length, 308);
fs.writeFileSync(dir + "replay.json", JSON.stringify(low));
