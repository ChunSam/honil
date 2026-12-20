import fs from "node:fs";
const dir = "coverage/boundaries/1-west-asia/screens/",
  out = "coverage/boundaries/west-ce-lossless/screens/";
const idx = JSON.parse(fs.readFileSync(dir + "index.json"));
const selected = [];
for (const [v, i, a, b, n] of JSON.parse(
  fs.readFileSync(dir + "comparisons.json"),
)) {
  if (a === b || n) continue;
  const view = idx.find((r) => r.v === v);
  const frames = view.frames.slice(0, i + 1);
  const previous = frames.findLastIndex((r) => r[2] < 0.55 || r[2] > 0.65);
  selected.push({
    ...view,
    frames:
      previous >= 0 && previous < i
        ? [frames[previous], frames[i]]
        : [frames[i]],
    lossless: true,
  });
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + "index.json", JSON.stringify(selected));
