import fs from "node:fs";
const dir = "coverage/boundaries/1-europe/screens/",
  out = "coverage/boundaries/europe-ce-lossless/screens/";
const idx = JSON.parse(fs.readFileSync(dir + "index.json"));
const selected = [];
const outside = JSON.parse(
  fs.readFileSync("docs/review/boundaries/europe-ce-pixels.json"),
).outside;
for (const [v, i, a, b, n] of JSON.parse(
  fs.readFileSync(dir + "comparisons.json"),
)) {
  const view = idx.find((r) => r.v === v);
  if (
    a === b ||
    (n &&
      !outside.some(
        ([id, x, y, h]) =>
          id === v && view.frames[i].join() === [y, x, h].join(),
      ))
  )
    continue;
  const frames = view.frames.slice(0, i + 1);
  const previous = frames.findLastIndex((r) => r[2] < 0.55 || r[2] > 0.65);
  const prior = selected.find((x) => x.v === v);
  if (prior) {
    prior.frames.push(
      ...(previous >= 0 && previous < i
        ? [frames[previous], frames[i]]
        : [frames[i]]),
    );
    continue;
  }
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
