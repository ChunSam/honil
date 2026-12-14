import { createWriteStream } from "node:fs";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fetchSource } from "./fetch-source.ts";
import { openPromise } from "yauzl";

const COMMIT = "04b4e06bb4cce4f4834a057efbd23d4453619256";
const ZIP_URL = `https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/${COMMIT}/cliopatria.geojson.zip`;
const ZIP_SHA256 =
  "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003";
const DIRECTORY = join(import.meta.dirname, "../data-raw/cliopatria");
const GEOJSON = "cliopatria.geojson";

async function extract(path: string, output: string) {
  const zip = await openPromise(path);
  try {
    for await (const entry of zip.eachEntry()) {
      if (entry.fileName === GEOJSON) {
        await pipeline(
          await zip.openReadStreamPromise(entry),
          createWriteStream(output),
        );
        return;
      }
    }
    throw new Error(`Missing ${GEOJSON} in ${ZIP_URL}`);
  } finally {
    zip.close();
  }
}

if (import.meta.main) {
  fetchSource({
    commit: COMMIT,
    url: ZIP_URL,
    sha256: ZIP_SHA256,
    directory: DIRECTORY,
    filename: GEOJSON,
    extract,
  }).catch((error) => {
    console.error("Cliopatria fetch failed:", error);
    process.exitCode = 1;
  });
}
