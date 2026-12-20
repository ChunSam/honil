import { islandPixels } from "./island-pixels.ts";
const drift: (number | number[] | boolean)[][] = [];
const outside: number[][] = [];
import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import jpeg from "jpeg-js";
import { get, hash, docs, root } from "./regional-views.ts";
import { difference } from "./verify-views.ts";
import maltese from "../../data-src/malta-islands.json" with { type: "json" };
import rules from "../../data-src/eastern-islands.json" with { type: "json" };
import gozoRules from "../../data-src/gozo-islands.json" with { type: "json" };
const gozo = process.argv.includes("--gozo-regression");
const mtPath = root + "malta-regression/screens/";
const mt = gozo
  ? get(
      mtPath + "report.json",
      "ef0ec23c5629da2819b0f4f7b607f7ed4656f27fc7f26174bf8384ad38d0a1db",
    )
  : null;
const malta = gozo || process.argv.includes("--malta-regression");
const eastern = malta || process.argv.includes("--eastern-regression");
const roman = root + "roman-regression/screens/";
const previous = eastern ? get(roman + "report.json") : null;
const eastPath = root + "eastern-regression/screens/";
const priorEast = malta
  ? get(
      eastPath + "report.json",
      "572ddde5e077e2f8b75a2f6a7664e690602e04f43b9a7162a9ed22df40101d33",
    )
  : null;
const out = gozo
  ? root + "gozo-regression/screens/"
  : malta
    ? root + "malta-regression/screens/"
    : eastern
      ? root + "eastern-regression/screens/"
      : roman;
mkdirSync(out, { recursive: true });
const plans = get(root + "0-west-asia/screens/index.json").map(
  ({
    v,
    start,
    end,
    choices,
    file,
  }: {
    v: number;
    start: number;
    end: number;
    choices: string[];
    file: string;
  }) => ({
    v,
    start,
    end,
    choices,
    file,
    changed: true,
    ...(gozo
      ? { gozo: true }
      : malta
        ? { malta: true }
        : eastern
          ? { eastern: true }
          : { roman: true }),
    frames: [] as number[][],
  }),
);
const check = process.argv.includes("--check");
const results = [];
const index = check ? hash(readFileSync(out + "index.json")) : "";
for (const region of [
  "",
  "0-southeast-asia",
  "0-south-asia",
  "0-central-north-asia",
  "0-west-asia",
  ...(eastern ? ["0-europe"] : []),
]) {
  const base = root + (region ? region + "/" : "") + "screens/";
  const report = get(docs + (region ? region + "-" : "") + "views.json");
  const ledger = get(base + "ledger.json", report.ledger);
  const latest = new Map<string, number[]>(
    previous?.results
      .find((r: { region: string }) => r.region === region)
      ?.rows.map((a: number[]) => [a[0] + ":" + a[1], a]),
  );
  const eastMap = new Map<string, number[]>(
    priorEast?.results
      .find((r: { region: string }) => r.region === region)
      ?.rows.map((a: number[]) => [a[0] + ":" + a[1], a]),
  );
  const rows = [];
  for (const { v, frames } of get(base + "index.json", report.index)) {
    const active = (gozo ? gozoRules : malta ? maltese : rules).rules.filter(
      (r) => r.reviewed && r.start <= plans[v].start && r.end >= plans[v].start,
    );
    if (eastern ? !active.length : v < 62) continue;
    for (const [i, f] of frames.entries()) {
      const [y, x, h] = f,
        c = Math.PI / 180;
      if (
        !(
          malta
            ? [[35.9, 14.45]]
            : eastern
              ? [
                  [35.2, 25],
                  [35, 33.4],
                ]
              : [
                  [40, 9],
                  [42, 9],
                  [37.5, 14],
                  [42.8, 10.3],
                  [39.6, 2.9],
                  [40, 4.1],
                ]
        ).some(([lat, lon]) => {
          const d = Math.max(
            0,
            Math.acos(
              Math.sin(y * c) * Math.sin(lat * c) +
                Math.cos(y * c) * Math.cos(lat * c) * Math.cos((x - lon) * c),
            ) -
              3 * c,
          );
          return (
            d < Math.acos(1 / (1 + h)) + 0.02 &&
            Math.sin(d) < (1 + h - Math.cos(d)) * 0.69 + 0.005
          );
        })
      )
        continue;
      if (h >= 0.55 && h <= 0.65)
        plans[v].frames.push(
          frames
            .slice(0, i)
            .reverse()
            .find((f: number[]) => f[2] < 0.55 || f[2] > 0.65),
        );
      const j = plans[v].frames.push(f) - 1;
      if (!check) {
        rows.push([v, i, j]);
        continue;
      }
      let source = readFileSync(
        base +
          (region ? report.index : "stable") +
          "/" +
          v +
          "-new-" +
          i +
          ".jpg",
      );
      assert.equal(
        hash(source),
        ledger.find(([s, k]: number[]) => s === v && k === i)[region ? 2 : 3],
      );
      const last = latest.get(v + ":" + i);
      if (last) {
        source = readFileSync(
          roman + previous.index + "/" + v + "-new-" + last[2] + ".jpg",
        );
        assert.equal(hash(source), last[4]);
      }
      const lastEast = eastMap.get(v + ":" + i);
      if (lastEast) {
        source = readFileSync(
          eastPath + priorEast.index + "/" + v + "-new-" + lastEast[2] + ".jpg",
        );
        assert.equal(hash(source), lastEast[4]);
      }
      if (gozo) {
        const lastMalta: [number, number, number, number, string, string] =
          mt.results[results.length].rows[rows.length];
        assert.deepEqual(lastMalta.slice(0, 3), [v, i, j]);
        source = readFileSync(
          mtPath + mt.index + "/" + v + "-new-" + j + ".jpg",
        );
        assert.equal(hash(source), lastMalta[4]);
      }
      const prior = readFileSync(out + index + "/" + v + "-old-" + j + ".jpg");
      const updated = readFileSync(
        out + index + "/" + v + "-new-" + j + ".jpg",
      );
      const delta = islandPixels(
        prior,
        updated,
        v,
        f,
        outside,
        eastern ? active : undefined,
      );
      if (hash(prior) !== hash(source)) {
        const delta = difference(
          jpeg.decode(source).data,
          jpeg.decode(prior).data,
        );
        if (delta) {
          assert.equal(delta, 1);
          const [a, b, c] = [source, prior, updated].map(
            (img) => jpeg.decode(img).data,
          );
          for (let l = 0; l < a.length; l += 4) {
            const d = Math.max(
              ...[0, 1, 2].map((channel) =>
                Math.abs(a[l + channel] - b[l + channel]),
              ),
            );
            if (d <= 40) continue;
            assert.deepEqual(b.subarray(l, l + 3), c.subarray(l, l + 3));
            drift.push([
              results.length,
              v,
              i,
              j,
              f,
              (l / 4) % 384,
              Math.floor(l / 1536),
              d,
              true,
            ]);
          }
        }
      }
      rows.push([v, i, j, delta, hash(updated), hash(prior)]);
    }
  }
  results.push({ region, rows });
  console.log(region, rows.length, rows.filter((a) => a[3]).length);
}
const data = JSON.stringify(
  plans.filter((p: { frames: number[][] }) => p.frames.length),
);
if (check) {
  assert.equal(hash(data), index);
  assert.deepEqual(
    results.map((r) => r.rows.length),
    malta
      ? [0, 0, 64, 33, 1124, 2614]
      : eastern
        ? [3, 3, 768, 618, 7622, 5704]
        : [0, 0, 88, 46, 2208],
  );
  writeFileSync(
    out + "report.json",
    JSON.stringify({ index, results, outside, ...(eastern ? { drift } : {}) }),
  );
  // Prior-session differences must match the exact archived coordinates and
  // amplitudes. The current before and after RGB values must also be identical.
  assert.deepEqual(
    drift,
    malta ? [] : eastern ? get(docs + "pre-africa/drift.json") : [],
  );
  assert.equal(
    outside.length,
    0,
    "Out-of-bounds pixels require separate review",
  );
} else writeFileSync(out + "index.json", data);
