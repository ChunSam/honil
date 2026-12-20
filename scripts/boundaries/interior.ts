import jpeg from "jpeg-js";
import { readFileSync, writeFileSync } from "node:fs";
export function interior(a: Uint8Array, b: Uint8Array, width: number) {
  const similar = (i: number, j: number) =>
    Math.max(
      Math.abs(a[i] - b[j]),
      Math.abs(a[i + 1] - b[j + 1]),
      Math.abs(a[i + 2] - b[j + 2]),
    ) <= 40;
  let n = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (similar(i, i)) continue;
    let prior = false,
      current = false;
    const x = (i / 4) % width;
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const j = i + 4 * (y * width + z);
        if (x + z < 0 || x + z >= width || j < 0 || j >= a.length) continue;
        prior ||= similar(i, j);
        current ||= similar(j, i);
      }
    if (!prior || !current) n++;
  }
  return n;
}
if (import.meta.main) {
  const d = "coverage/boundaries/screens/";
  const out = [];
  for (const [v, i, , , , , n] of JSON.parse(
    readFileSync(d + "ledger.json", "utf8"),
  )) {
    if (!n) continue;
    const get = (mode: string) =>
      jpeg.decode(
        readFileSync(d + "stable/" + v + "-" + mode + "-" + i + ".jpg"),
      ).data;
    out.push([v, i, n, interior(get("old"), get("new"), 384)]);
  }
  writeFileSync(d + "interior.json", JSON.stringify(out));
  console.log(
    out.filter((x) => x[3]).length,
    out.sort((a, b) => b[3] - a[3]).slice(0, 5),
  );
}
