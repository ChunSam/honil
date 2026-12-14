import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { openPromise } from "yauzl";

const COMMIT = "04b4e06bb4cce4f4834a057efbd23d4453619256";
const ZIP_URL = `https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/${COMMIT}/cliopatria.geojson.zip`;
const ZIP_SHA256 =
  "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003";
const DIRECTORY = join(import.meta.dirname, "../data-raw/cliopatria");
const GEOJSON = "cliopatria.geojson";
const SOURCE = "SOURCE.json";

export function shouldSkip(
  exists: boolean,
  source: unknown,
  force: boolean,
): boolean {
  return (
    !force &&
    exists &&
    typeof source === "object" &&
    source !== null &&
    "commit" in source &&
    source.commit === COMMIT &&
    "sha256" in source &&
    source.sha256 === ZIP_SHA256
  );
}

export function verifySha256(actual: string): void {
  if (actual !== ZIP_SHA256) {
    throw new Error(`SHA-256 mismatch: expected ${ZIP_SHA256}, got ${actual}`);
  }
}

async function readSource(): Promise<unknown> {
  try {
    return JSON.parse(await readFile(join(DIRECTORY, SOURCE), "utf8"));
  } catch (error) {
    if (
      error instanceof SyntaxError ||
      (error as NodeJS.ErrnoException).code === "ENOENT"
    )
      return null;
    throw error;
  }
}

async function download(path: string) {
  console.log(`Downloading ${ZIP_URL}`);
  const response = await fetch(ZIP_URL);
  if (!response.ok || !response.body) {
    throw new Error(
      `Cannot download ${ZIP_URL}: HTTP ${response.status} ${response.statusText}`,
    );
  }
  const hash = createHash("sha256");
  await pipeline(
    response.body,
    async function* (chunks) {
      for await (const chunk of chunks) {
        hash.update(chunk);
        yield chunk;
      }
    },
    createWriteStream(path),
  );
  verifySha256(hash.digest("hex"));
}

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

async function main() {
  const output = join(DIRECTORY, GEOJSON);
  const exists = await stat(output).then(
    (file) => file.isFile(),
    () => false,
  );
  if (
    shouldSkip(exists, await readSource(), process.argv.includes("--force"))
  ) {
    console.log(`Already fetched ${output} (use --force to refresh)`);
    return;
  }

  await mkdir(DIRECTORY, { recursive: true });
  const temp = await mkdtemp(join(DIRECTORY, ".fetch-"));
  try {
    const archive = join(temp, "source.zip");
    await download(archive);
    await extract(archive, join(temp, GEOJSON));
    const source = {
      url: ZIP_URL,
      commit: COMMIT,
      sha256: ZIP_SHA256,
      fetchedAt: new Date().toISOString(),
    };
    await writeFile(join(temp, SOURCE), JSON.stringify(source, null, 2) + "\n");
    await rename(join(temp, GEOJSON), output);
    await rename(join(temp, SOURCE), join(DIRECTORY, SOURCE));
    console.log(`Saved ${output}`);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  main().catch((error) => {
    console.error("Cliopatria fetch failed:", error);
    process.exitCode = 1;
  });
}
