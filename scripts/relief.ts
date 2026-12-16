import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fetchSource, verifySha256 } from "./fetch-source.ts";

const pins = {
  N36E127: "2c319768aa062b613d4195655fdbd20b8b61729f4c7a7b1cc0b27e46a6589676",
  N36E128: "6d38ba8e9dd7737c4c48bf2e348e96857315076cc39b21439ffbe104b1cc80d0",
  N37E127: "ef253d549196ce2239cb8c8c85f912b7f660855dc2cdf969dd174d2689b44a11",
  N37E128: "9761db5f9d2b3f3fdc85e0c8d50e254e91369e7b5af657544a241db7f0c1a2e7",
};
export function relief(size: number, get: (x: number, y: number) => number) {
  const out = new Uint8Array(size * size).fill(128);
  for (let y = 1; y < size - 1; y++)
    for (let x = 1; x < size - 1; x++) {
      const samples = [
        get(x - 1, y),
        get(x + 1, y),
        get(x, y - 1),
        get(x, y + 1),
        get(x, y),
      ];
      if (samples.includes(-32768)) continue;
      const [w, e, n, s] = samples;
      const slope = (e - w) / 0.8 + s - n;
      const fade = Math.min(
        1,
        Math.min(x, y, size - 1 - x, size - 1 - y) / (size * 0.08),
      );
      out[y * size + x] = 128 + Math.round(125 * fade * Math.tanh(slope / 270));
    }
  return out;
}
export async function heights() {
  const grids = await Promise.all(
    Object.entries(pins).map(async ([id, sha256]) => {
      const filename = id + ".hgt.gz";
      const path = await fetchSource({
        filename,
        sha256,
        commit: "skadi-v1",
        directory: join(import.meta.dirname, "../data-raw/skadi", id),
        url:
          "https://s3.amazonaws.com/elevation-tiles-prod/skadi/" +
          id.slice(0, 3) +
          "/" +
          filename,
      });
      const bytes = await readFile(path);
      verifySha256(sha256, createHash("sha256").update(bytes).digest("hex"));
      const grid = gunzipSync(bytes);
      if (grid.length !== 3601 ** 2 * 2) throw Error("Invalid HGT");
      return grid;
    }),
  );
  return (x: number, y: number) => {
    const u = Math.round(((x + 0.5) * 7200) / 512),
      v = Math.round(((y + 0.5) * 7200) / 512);
    const grid = grids[(v < 3600 ? 2 : 0) + (u >= 3600 ? 1 : 0)];
    return grid.readInt16BE(2 * ((v % 3600) * 3601 + (u % 3600)));
  };
}
if (import.meta.main) {
  const dir = join(import.meta.dirname, "../public/data");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "relief-v1.bin"), relief(512, await heights()));
}
