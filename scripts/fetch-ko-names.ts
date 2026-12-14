import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { ambiguities, mergeNames, type ManualName } from "./manual-names.ts";
import { polityId } from "./polity-id.ts";

type Properties = {
  Type: string;
  Wikidata?: string | null;
  Name: string;
  Wikipedia: string;
  Area: number;
};
type Polity = { id: string; en: string; wikipedia: string; area: number };
type Redirect = { from: string; to: string };
export type Entity = {
  claims?: {
    P625?: {
      mainsnak: {
        datavalue?: {
          value: { longitude: number; latitude: number; globe?: string };
        };
      };
    }[];
  };
  redirects?: Redirect;
  labels?: { ko?: { value: string }; en?: { value: string } };
  sitelinks?: { kowiki?: { title: string } };
  missing?: string | boolean;
};
type Batch = {
  entities: Record<string, Entity | undefined>;
  redirects?: Redirect[];
};
type Snapshot = {
  fetchedAt: string;
  batches: { ids: string[]; response: Batch }[];
};

export function collectPolities(
  features: { properties: Properties }[],
  includeSlugs = false,
) {
  const rows = new Map<string, Polity>();
  for (const { properties: p } of features) {
    const id = includeSlugs ? polityId(p) : p.Wikidata;
    if (p.Type !== "POLITY" || !id) continue;
    const previous = rows.get(id);
    if (!previous || p.Area > previous.area)
      rows.set(id, { id, en: p.Name, wikipedia: p.Wikipedia, area: p.Area });
  }
  return rows;
}

export function topMissing(
  rows: Map<string, Polity>,
  names: Record<string, string>,
  limit: number,
) {
  return [...rows.values()]
    .filter((row) => !Object.hasOwn(names, row.id))
    .sort((a, b) => b.area - a.area || a.id.localeCompare(b.id))
    .slice(0, limit);
}

export function resolveEntity(id: string, batch: Batch) {
  const target =
    batch.entities[id]?.redirects?.to ??
    batch.redirects?.find((r) => r.from === id)?.to ??
    id;
  return batch.entities[target] ?? batch.entities[id];
}

export function resolveName(id: string, batch: Batch) {
  const entity = resolveEntity(id, batch);
  if (entity && entity.missing === undefined) {
    const label = entity.labels?.ko?.value;
    if (label) return { ko: label, source: "label" } as const;
    const title = entity.sitelinks?.kowiki?.title;
    if (title) return { ko: title, source: "kowiki" } as const;
  }
  return { source: "missing" } as const;
}

export function retryDelay(
  attempt: number,
  header: string | null,
  now: number,
) {
  const backoff = 1000 * 2 ** attempt;
  if (!header) return backoff;
  const delay = /^\d+$/.test(header)
    ? Number(header) * 1000
    : Date.parse(header) - now;
  return Number.isFinite(delay) ? Math.max(backoff, delay) : backoff;
}

async function fetchBatch(ids: string[], claims: boolean): Promise<Batch> {
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.search = new URLSearchParams({
    action: "wbgetentities",
    format: "json",
    ids: ids.join("|"),
    props: claims ? "claims" : "labels|sitelinks",
    languages: "ko|en",
    sitefilter: "kowiki",
    redirects: "yes",
  }).toString();
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "honil-data-build/0.1 (https://github.com/ChunSam/honil)",
      },
    });
    if (response.ok) {
      const batch = await response.json();
      if (batch.error || !batch.entities)
        throw new Error(JSON.stringify(batch.error ?? batch));
      return batch;
    }
    await response.body?.cancel();
    if (attempt >= 5 || (response.status !== 429 && response.status < 500))
      throw new Error(`Wikidata HTTP ${response.status}`);
    const delay = retryDelay(
      attempt,
      response.headers.get("retry-after"),
      Date.now(),
    );
    console.warn(`Wikidata HTTP ${response.status}, retrying in ${delay} ms`);
    await sleep(delay);
  }
}

const raw = join(import.meta.dirname, "../data-raw");
export async function snapshot(
  ids: string[],
  kind: "ko" | "places" = "ko",
  directory = raw,
): Promise<Snapshot> {
  const dir = join(directory, "wikidata");
  const path = join(dir, kind + ".json");
  if (!process.argv.includes("--force")) {
    try {
      const cached: Snapshot = JSON.parse(await readFile(path, "utf8"));
      if (cached.batches.flatMap((b) => b.ids).join("|") === ids.join("|"))
        return cached;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  const batches: Snapshot["batches"] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const group = ids.slice(i, i + 50);
    if (i) await sleep(300);
    batches.push({
      ids: group,
      response: await fetchBatch(group, kind === "places"),
    });
    console.log(`Fetched ${i + group.length}/${ids.length}`);
  }
  const result = { fetchedAt: new Date().toISOString(), batches };
  await mkdir(dir, { recursive: true });
  await writeFile(path + ".tmp", JSON.stringify(result));
  await rename(path + ".tmp", path);
  return result;
}

export async function resolvePolities() {
  const input = join(raw, "cliopatria/cliopatria.geojson");
  const features: {
    properties: Properties & { FromYear: number; ToYear: number };
  }[] = JSON.parse(await readFile(input, "utf8")).features;
  const spans = features
    .filter((f) => f.properties.Type === "POLITY")
    .map(({ properties: p }) => ({
      id: polityId(p),
      from: p.FromYear,
      to: p.ToYear,
      area: p.Area,
    }));
  const rows = collectPolities(features, true);
  const { fetchedAt, batches } = await snapshot(
    [...collectPolities(features).keys()].sort(),
  );
  const base: Record<string, string> = {};
  const sources: Record<
    string,
    ReturnType<typeof resolveName>["source"] | ManualName["method"]
  > = {};
  const counts = { label: 0, kowiki: 0, missing: 0 };
  for (const { ids, response } of batches) {
    for (const id of ids) {
      const { ko, source } = resolveName(id, response);
      sources[id] = source;
      counts[source]++;
      if (ko) base[id] = ko;
    }
  }
  const manual: ManualName[] = JSON.parse(
    await readFile(
      join(import.meta.dirname, "../data-src/names-ko-manual.json"),
      "utf8",
    ),
  );
  const names = mergeNames(base, manual, new Set(rows.keys()));
  for (const id of rows.keys()) sources[id] ??= "missing";
  for (const { id, method } of manual) sources[id] = method;
  return {
    rows,
    spans,
    manual,
    names,
    sources,
    fetchedAt,
    counts,
    before: Object.keys(base).length,
  };
}

async function main() {
  const { rows, spans, names, sources, fetchedAt, counts, before } =
    await resolvePolities();
  const issues = ambiguities(names, spans);
  console.log("Korean name ambiguities:", issues.length);
  for (const { ko, ids } of issues) console.warn(ko, ids.join(", "));
  const missing = topMissing(rows, names, rows.size);
  const output = join(import.meta.dirname, "../public/data/names");
  await mkdir(output, { recursive: true });
  await mkdir(join(raw, "names"), { recursive: true });
  await writeFile(join(output, "ko.json"), JSON.stringify(names));
  await writeFile(
    join(raw, "names/sources-ko.json"),
    JSON.stringify(sources, null, 2) + "\n",
  );
  await writeFile(
    join(raw, "names/missing-ko.json"),
    JSON.stringify(missing, null, 2) + "\n",
  );
  console.log({
    fetchedAt,
    total: rows.size,
    wikidata: counts,
    before,
    after: Object.keys(names).length,
    remaining: missing.length,
  });
  console.table(missing.slice(0, 200));
}

if (import.meta.main) await main();
