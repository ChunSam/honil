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
type Pin = { commit: string; sha256: string };
type Source = Pin & {
  url: string;
  directory: string;
  filename: string;
  extract?: (path: string, output: string) => Promise<void>;
};

const SOURCE = "SOURCE.json";

export function shouldSkip(
  pin: Pin,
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
    source.commit === pin.commit &&
    "sha256" in source &&
    source.sha256 === pin.sha256
  );
}

export function verifySha256(expected: string, actual: string): void {
  if (actual !== expected) {
    throw new Error(`SHA-256 mismatch: expected ${expected}, got ${actual}`);
  }
}

async function readSource(directory: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(join(directory, SOURCE), "utf8"));
  } catch (error) {
    if (
      error instanceof SyntaxError ||
      (error as NodeJS.ErrnoException).code === "ENOENT"
    )
      return null;
    throw error;
  }
}

async function download(path: string, url: string, sha256: string) {
  console.log(`Downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(
      `Cannot download ${url}: HTTP ${response.status} ${response.statusText}`,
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
  verifySha256(sha256, hash.digest("hex"));
}

export async function fetchSource(config: Source) {
  const { directory, filename, url, commit, sha256, extract } = config;
  const output = join(directory, filename);
  const exists = await stat(output).then(
    (file) => file.isFile(),
    () => false,
  );
  if (
    shouldSkip(
      config,
      exists,
      await readSource(directory),
      process.argv.includes("--force"),
    )
  ) {
    console.log(`Already fetched ${output} (use --force to refresh)`);
    return output;
  }

  await mkdir(directory, { recursive: true });
  const temp = await mkdtemp(join(directory, ".fetch-"));
  try {
    const file = join(temp, filename);
    const raw = extract ? join(temp, "source.zip") : file;
    await download(raw, url, sha256);
    if (extract) await extract(raw, file);
    const source = { url, commit, sha256, fetchedAt: new Date().toISOString() };
    await writeFile(join(temp, SOURCE), JSON.stringify(source, null, 2) + "\n");
    await rename(file, output);
    await rename(join(temp, SOURCE), join(directory, SOURCE));
    console.log(`Saved ${output}`);
    return output;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
