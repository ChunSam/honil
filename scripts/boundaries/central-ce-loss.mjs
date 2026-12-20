import console from "node:console";
import fs from "node:fs";
fs.mkdirSync("coverage/boundaries/central-ce-lossless/screens/", {
  recursive: true,
});
const d = "coverage/boundaries/1-central-north-asia/screens/",
  data = JSON.parse(
    fs.readFileSync("docs/review/boundaries/central-ce-pixels.json"),
  ),
  idx = JSON.parse(fs.readFileSync(d + "index.json"));
const views = [];
for (const { v, frames, ...s } of idx) {
  const outside = data.outside.filter((r) => r[0] === v);

  const keep = new Set();
  for (const [, x, y, h] of outside) {
    const i = frames.findIndex((a) => a.join() === [y, x, h].join());
    if (i < 0) throw Error();
    if (h >= 0.55 && h <= 0.65)
      keep.add(
        frames.slice(0, i).findLastIndex((r) => r[2] < 0.55 || r[2] > 0.65),
      );
    keep.add(i);
  }
  frames.forEach(([y], i) => {
    if ([48.6, 48.32, 48.52, 50.98].includes(y)) keep.add(i);
  });
  keep.delete(-1);
  if (!keep.size) continue;
  views.push({ v, ...s, frames: [...keep].map((i) => frames[i]) });
}
fs.writeFileSync(
  "coverage/boundaries/central-ce-lossless/screens/index.json",
  JSON.stringify(views),
);
console.log(
  views.length,
  views.reduce((s, v) => s + v.frames.length, 0),
);
