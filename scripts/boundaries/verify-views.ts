import { format } from "prettier";
import jpeg from "jpeg-js";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { strips } from "./baseline.ts";
import type { planFrames } from "./views.ts";
export function difference(a: Uint8Array, b: Uint8Array) {
  assert.equal(a.length, b.length);
  let count = 0;
  for (let i = 0; i < a.length; i += 4)
    if (
      Math.max(
        Math.abs(a[i] - b[i]),
        Math.abs(a[i + 1] - b[i + 1]),
        Math.abs(a[i + 2] - b[i + 2]),
      ) > 40
    )
      count++;
  return count;
}
if (import.meta.main) {
  const dir = "coverage/boundaries/screens/",
    data = dir + "stable/";
  const read = (name: string) => readFileSync(dir + name);
  const hash = (a: Buffer | string) =>
    createHash("sha256").update(a).digest("hex");
  const index = read("index.json");
  const report = [],
    countries = [],
    years = [],
    ledger = [];
  const files = new Set(readdirSync(data));
  for (const { v, start, end, choices, frames, changed } of JSON.parse(
    index.toString(),
  )) {
    const file = read(v + ".json");
    const plan: ReturnType<typeof planFrames> & {
      countries: [string, number][];
      exposures: [number, number[][]][];
      before: string;
      after: string;
      list: [number, number, number, string][];
    } = JSON.parse(file.toString());
    assert.deepEqual(plan.frames, frames);
    if (!changed) assert.equal(plan.before, plan.after);
    const entries: (readonly [
      number,
      number,
      string,
      string,
      number,
      number,
      number,
    ])[] = [];
    for (let i = 0; i < frames.length; i++) {
      const capture = (mode: string) => {
        const key = v + "-" + mode + "-" + i + ".jpg";
        assert(files.delete(key), key);
        const bytes = readFileSync(data + key);
        const image = jpeg.decode(bytes);
        assert.equal(image.width, 384);
        assert.equal(image.height, 384);
        return { image, digest: hash(bytes), hits: strips(image) };
      };
      const a = capture("new"),
        b = changed ? capture("old") : a;
      entries.push([
        v,
        i,
        b.digest,
        a.digest,
        b.hits,
        a.hits,
        b.digest === a.digest ? 0 : difference(a.image.data, b.image.data),
      ] as const);
    }
    for (const [, pairs] of plan.exposures) {
      assert(pairs.length);
      for (const [w, e] of pairs)
        assert(
          frames[w][1] < frames[e][1] &&
            frames[w][2] === 0.08 &&
            frames[e][2] === 0.08,
        );
    }
    ledger.push(...entries);
    for (let year = start; year <= end; year++)
      if (year) years.push([year, v, choices]);
    for (const [i, [, output, part, id]] of plan.list.entries()) {
      const { overview, whole, walk, sides } = plan.components[i];
      assert(whole && walk.length && new Set(sides).size === 2);
      const country = plan.countries.find((c) => c[0] === id)![1];
      const cameras = [...new Set([country, overview, ...walk, ...sides])];
      countries.push([
        v,
        id,
        output,
        part,
        country,
        overview,
        walk,
        sides,
        cameras.filter((j) => entries[j][6]),
        cameras.filter((j) => entries[j][5]),
      ]);
    }
    report.push({
      v,
      start,
      end,
      choices,
      changed,
      plan: hash(file),
      captures: hash(JSON.stringify(entries)),
      parts: plan.list.length,
      exposures: plan.exposures.length,
      samples: plan.components.reduce((s, c) => s + c.samples, 0),
      frames: entries.length,
      delta: entries.filter((e) => e[6]).length,
      strips: entries.filter((e) => e[5]).length,
    });
  }
  assert.equal(files.size, 0);
  const save = (name: string, a: unknown[]) => {
    const s = JSON.stringify(a);
    writeFileSync(dir + name + ".json", s);
    return hash(s);
  };
  writeFileSync(
    "docs/review/boundaries/views.json",
    await format(
      JSON.stringify(
        {
          index: hash(index),
          ledger: save("ledger", ledger),
          years: save("years", years),
          countries: save("countries", countries),
          report,
        },
        null,
        2,
      ),
      { parser: "json" },
    ),
  );
}
