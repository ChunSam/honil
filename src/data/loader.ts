import type { Geography } from "./geography";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { CoastAtlas } from "../globe/world-coast";
import {
  normalizeBase,
  runtimeOverlays,
  type OverlayFeature,
} from "./merge.ts";
import { loadCoastDetours } from "./coast-detours.ts";
import { loadIslandGroups } from "./island-groups.ts";
import { dropFitted, loadFitted } from "./fitted-store.ts";
import type { Names } from "./names";
import type { Theory } from "./theories";
import type { HistoryEvent } from "./events";
import type { Epoch } from "./epochs";

type EpochEntry = Epoch & { file: string };
type Polity = Partial<
  Pick<
    OverlayFeature["properties"],
    | "clipOnly"
    | "relabel"
    | "theory"
    | "note_ko"
    | "confidence"
    | "sources"
    | "unsupportedShare"
    | "unsupportedSegments"
  >
> & {
  // Zero-based row in the pinned source, before filtering RELATION records.
  row?: number;
  ryukyuOffset?: number;
  // Empty means fully covered. An absent residual means the cut failed.
  group?: { members: number[]; residual?: MultiPolygon["coordinates"] };
  parents?: PolityFeature[];
  residualKey?: string;
  // Source rows explicitly replaced by this overlay fragment.
  lineage?: number[];
  overlaps?: Pick<Polity, "id" | "name" | "relabel">[];
  baseSegments?: Position[][];
  supportedSegments?: Position[][];
  id: string;
  name: string;
  from: number;
  to: number;
  polityFrom: number;
  polityTo: number;
  wikidata: string;
  wikipedia: string;
  source?: "overlay" | "cliopatria";
  reviewed?: boolean;
  overlayId?: string;
  islandSupplement?: boolean;
  landContour?: boolean;
  coastParents?: Position[][];
  // Rules of source-fragments.ts that changed this outline.
  fragments?: string[];
  originalName?: string;
};
export type PolityTopology = Topology<{ polities: GeometryCollection<Polity> }>;
export type PolityFeature = Feature<Polygon | MultiPolygon, Polity>;

export function toPolities(topology: PolityTopology): PolityFeature[] {
  // build-epochs validates that this collection contains only polygon geometries.
  return normalizeBase(
    feature(topology, topology.objects.polities).features as PolityFeature[],
  );
}

async function fetchData<T>(file: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.json();
}

export type SeaLabel = {
  key: string;
  ko: string;
  lat: number;
  lng: number;
  rank: number;
};

export async function loadOverlays() {
  const { features } = await fetchData<{ features: OverlayFeature[] }>(
    "overlay/east-asia.geojson",
  );
  return runtimeOverlays(features, import.meta.env.DEV);
}

export function loadEvents() {
  return fetchData<HistoryEvent[]>("events/events.json");
}

export function loadTheories() {
  return fetchData<Theory[]>("theories.json");
}

export function loadSeas() {
  return fetchData<SeaLabel[]>("base/seas.json");
}

let names: Promise<Names> | undefined;
export function loadNames() {
  return (names ??= fetchData<Names>("names/ko.json").catch((error) => {
    console.warn("Could not load Korean names", error);
    names = undefined;
    return {};
  }));
}

let index: Promise<EpochEntry[]> | undefined;
const cache = new Map<string, Promise<PolityFeature[]>>();

export function loadEpochs() {
  return (index ??= fetchData<EpochEntry[]>("base/epochs.json").catch(
    (error) => {
      index = undefined;
      throw error;
    },
  ));
}

// What the browser needs to fit outlines to the coast itself.
export const loadCoastDetails = (period: Epoch) =>
  Promise.all([loadIslandGroups(period), loadCoastDetours(period)]).catch(
    (error) => console.warn("Could not load coast details", error),
  );

// Bound decoded data while preserving in-flight deduplication during rapid seeks.
const pendingEpochs = new Map<string, Promise<PolityFeature[]>>();
export function loadEpoch({ file, start, end }: EpochEntry) {
  const cached = cache.get(file);
  if (cached) {
    cache.delete(file);
    cache.set(file, cached);
    return cached;
  }
  const loading = pendingEpochs.get(file);
  if (loading) return loading;
  const details = loadFitted({ file, start, end }, fetchData).then((stored) =>
    stored ? undefined : loadCoastDetails({ start, end }),
  );
  const request: Promise<PolityFeature[]> = fetchData<PolityTopology>(
    `base/${file}`,
  )
    .then(toPolities)
    .then(async (rows) => {
      await details;
      cache.set(file, request);
      if (cache.size > 12) {
        const oldest = cache.keys().next().value!;
        cache.delete(oldest);
        dropFitted(oldest);
      }
      return rows;
    })
    .finally(() => pendingEpochs.delete(file));
  pendingEpochs.set(file, request);
  return request;
}

let land: Promise<CoastAtlas> | undefined;
export function loadLand() {
  return (land ??= fetchLand().catch((error) => {
    land = undefined;
    throw error;
  }));
}

async function fetchLand() {
  const atlas = await fetchData<CoastAtlas>("base/coast.json");
  if (
    !Array.isArray(atlas.overview) ||
    atlas.overview.length !== 648 ||
    !Array.isArray(atlas.detail)
  )
    throw Error("Invalid coast atlas");
  return atlas;
}

// Keep failed registries distinct from empty ones so URL choices survive a retry.
export async function loadExtras(onError: (error: unknown) => void) {
  async function optional<T>(request: Promise<T[]>): Promise<T[] | null> {
    try {
      const rows = await request;
      if (!Array.isArray(rows)) throw new Error("Expected a data array");
      return rows;
    } catch (error) {
      onError(error);
      return null;
    }
  }

  const [seas, theories, overlays, events] = await Promise.all([
    optional(loadSeas()),
    optional(loadTheories()),
    optional(loadOverlays()),
    optional(loadEvents()),
  ]);
  return { seas: seas ?? [], theories, overlays: overlays ?? [], events };
}

export async function loadGeography() {
  const data = await fetchData<Geography>("geography.json");
  if (
    !Array.isArray(data.dates?.names) ||
    !Array.isArray(data.dates.roles) ||
    !Array.isArray(data.cities) ||
    !Array.isArray(data.rivers)
  )
    throw Error("Invalid geography");
  for (const item of [...data.cities, ...data.rivers]) {
    if (
      !item.id ||
      !item.ko ||
      !Array.isArray(item.aliases) ||
      !Number.isFinite(item.lat) ||
      !Number.isFinite(item.lng) ||
      !item.source.startsWith("https://")
    )
      throw Error("Invalid geography location");
  }
  for (const river of data.rivers) {
    const parts = [river.lines, river.simple];
    if (river.estuary) {
      const { source, links } = river.estuary;
      if (!source.startsWith("https://") || !Array.isArray(links))
        throw Error("Invalid estuary");
      if (links.length) parts.push(links);
    }
    for (const lines of parts) {
      if (
        !Array.isArray(lines) ||
        !lines.length ||
        lines.some(
          (line) =>
            !Array.isArray(line) ||
            line.length < 2 ||
            line.some(
              (p) =>
                !Array.isArray(p) ||
                !Number.isFinite(p[0]) ||
                !Number.isFinite(p[1]),
            ),
        )
      )
        throw Error("Invalid river geometry");
    }
  }
  for (const period of [...data.dates.names, ...data.dates.roles]) {
    if (
      !period.source.startsWith("https://") ||
      !Number.isInteger(period.from) ||
      !Number.isInteger(period.to)
    )
      throw Error("Invalid geography period");
  }
  return data;
}
export function loadHistories() {
  return fetchData<import("./history").Milestone[]>("histories.json");
}
