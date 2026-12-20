import jpeg from "jpeg-js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { frames } from "../remaining/export.ts";
import { restoreBorders } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import type { CoastAtlas } from "../../src/globe/world-coast.ts";

// Diagnostic for the fixed palette screenshots. Require a water/neutral/fill
// transition in one scan, ignoring isolated neutral islands and single pixels.
export function strips({
  width,
  height,
  data,
}: {
  width: number;
  height: number;
  data: Uint8Array;
}) {
  const types = new Uint8Array(width * height);
  for (let i = 0; i < types.length; i++) {
    const a = data[i * 4],
      b = data[i * 4 + 1],
      c = data[i * 4 + 2];
    types[i] =
      a < 75 && b < 110 && c >= 90 && c > a + 42
        ? 1
        : Math.abs(a - 180) < 16 &&
            Math.abs(b - 184) < 16 &&
            Math.abs(c - 163) < 19
          ? 2
          : Math.max(a, b, c) > 145 &&
              Math.max(a, b, c) - Math.min(a, b, c) > 32
            ? 3
            : 0;
  }
  let count = 0;
  function scan(start: number, step: number, n: number) {
    let side = 0,
      gray = 0,
      unknown = 0;
    for (let j = 0; j < n; j++) {
      const t = types[start + step * j];
      if (t === 0) {
        if (++unknown > 3) {
          side = 0;
          gray = 0;
        }
        continue;
      }
      unknown = 0;
      if (t === 2) {
        gray++;
        continue;
      }
      if (side && side !== t && gray >= 2) count++;
      side = t;
      gray = 0;
    }
  }
  for (let x = 0; x < width; x++) scan(x, width, height);
  for (let y = 0; y < height; y++) scan(y * width, 1, width);
  return count;
}

export function profile(
  r: number[][],
  land: (x: number, y: number) => boolean,
) {
  let coastal = 0,
    stairs = 0,
    long = 0,
    previous = 0;
  for (let i = 1; i < r.length; i++) {
    const [x, y] = r[i - 1],
      dx = r[i][0] - x,
      dy = r[i][1] - y,
      len = Math.hypot(dx, dy);
    if (!len) continue;
    if (len >= 1) long++;
    const axis =
      len < 0.5 && Math.abs(dx) < 0.05 * len
        ? 1
        : len < 0.5 && Math.abs(dy) < 0.05 * len
          ? 2
          : 0;
    if (axis && previous && axis !== previous) stairs++;
    previous = axis;
    const n = Math.ceil(len / 0.05);
    for (let j = 0; j < n; j++) {
      const u = x + (dx * (j + 0.5)) / n,
        v = y + (dy * (j + 0.5)) / n;
      if (!land(u, v)) continue;
      for (let h = 0.025; h <= 0.251; h += 0.025) {
        if (!land(u - (dy * h) / len, v + (dx * h) / len)) {
          coastal++;
          break;
        }
      }
    }
  }
  return { coastal, stairs, long };
}
if (import.meta.main) {
  const dir = "docs/review/boundaries/";
  const atlas: CoastAtlas = JSON.parse(
    readFileSync("public/data/base/coast.json", "utf8"),
  );
  const full = { ...atlas, overview: atlas.overview.slice() };
  for (const id of atlas.detail)
    full.overview[id] = JSON.parse(
      readFileSync("public/data/base/coast/" + id + ".json", "utf8"),
    );
  const detail = (x: number, y: number) => isLand(full, x, y);
  const cache = new Map<string, ReturnType<typeof profile>>();
  const lines = ["view,output,part,ring,coastal,stairs,long"];
  let view = 0,
    instances = 0,
    coastal = 0,
    stairs = 0,
    long = 0;
  for (const { rows } of frames(true)) {
    const shown = shoreFit(displayBorders(restoreBorders(rows)), (x, y) =>
      isLand(atlas, x, y),
    );
    for (const [i, f] of shown.entries()) {
      instances++;
      const g = f.geometry;
      for (const [j, part] of (g.type === "Polygon"
        ? [g.coordinates]
        : g.coordinates
      ).entries()) {
        for (const [k, ring] of part.entries()) {
          const key = createHash("sha256")
            .update(JSON.stringify(ring))
            .digest("hex");
          const p = cache.get(key) ?? profile(ring, detail);
          cache.set(key, p);
          lines.push([view, i, j, k, p.coastal, p.stairs, p.long].join(","));
          if (p.coastal) coastal++;
          if (p.stairs) stairs++;
          if (p.long) long++;
        }
      }
    }
    view++;
  }
  const screenshots = Object.fromEntries(
    [
      "france",
      "italy",
      "seto",
      "seto-modern",
      "korea",
      "europe",
      "northeast",
    ].map((n) => {
      const buf = readFileSync(dir + n + "-before.jpg");
      return [
        n,
        {
          hash: createHash("sha256").update(buf).digest("hex"),
          strips: strips(jpeg.decode(buf)),
        },
      ];
    }),
  );
  const csv = lines.join("\n") + "\n";
  mkdirSync("coverage/boundaries", { recursive: true });
  writeFileSync("coverage/boundaries/baseline.csv", csv);
  const result = {
    view,
    instances,
    rings: lines.length - 1,
    coastal,
    stairs,
    long,
    hash: createHash("sha256").update(csv).digest("hex"),
    screenshots,
  };
  writeFileSync(dir + "baseline.json", JSON.stringify(result, null, 2) + "\n");
  console.log(result);
}

// Pixel labels from independently specified ownership and observed picking.
export function ownershipErrors(
  expected: readonly string[],
  observed: readonly string[],
) {
  if (expected.length !== observed.length)
    throw Error("Incomplete ownership mask");
  return expected.flatMap((owner, i) => (owner === observed[i] ? [] : [i]));
}
