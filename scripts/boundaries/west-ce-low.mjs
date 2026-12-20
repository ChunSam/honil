import assert from "node:assert/strict";
import fs from "node:fs";
import jpeg from "jpeg-js";
import { createHash } from "node:crypto";
import med from "../../data-src/mediterranean-islands.json" with { type: "json" };
import aeg from "../../data-src/aegean-islands.json" with { type: "json" };
const dir = "coverage/boundaries/1-west-asia/screens/";
const raw = fs.readFileSync(dir + "index.json");
const views = JSON.parse(raw);
const folder = dir + createHash("sha256").update(raw).digest("hex") + "/";
const low = [];
const loss = JSON.parse(
  fs.readFileSync("docs/review/boundaries/west-ce-loss.json"),
);
for (const [v, i, a, b, n] of JSON.parse(
  fs.readFileSync(dir + "comparisons.json"),
)) {
  if (a === b || n) continue;
  const { frames, start } = views.find((r) => r.v === v);
  const [y, x, h] = frames[i];
  const c = Math.PI / 180,
    w = y * c;
  const boxes = [...med.rules, ...aeg.rules]
    .filter((r) => r.start <= start && r.end >= start)
    .map((r) => {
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
  assert(max <= 40);
  const [, , , bounds, peak] = loss.find(
    ([id, , pos]) => id === v && pos.join() === [y, x, h].join(),
  );
  const [left, top, right, bottom] = bounds;
  assert(
    boxes.some(
      ([[l, r], [t, b]]) =>
        left >= l && right - 1 <= r && top >= t && bottom - 1 <= b,
    ),
  );
  assert(peak > 0);
  low.push([v, i, channels, max]);
}
assert.equal(low.length, 7);
fs.writeFileSync(
  "docs/review/boundaries/west-ce-low.json",
  JSON.stringify(low) + "\n",
);
