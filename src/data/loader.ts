import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import {
  normalizeBase,
  runtimeOverlays,
  type OverlayFeature,
} from "./merge.ts";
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

export function loadEpoch({ file }: EpochEntry) {
  const cached = cache.get(file);
  if (cached) return cached;
  const request = fetchData<PolityTopology>(`base/${file}`)
    .then(toPolities)
    .catch((error) => {
      cache.delete(file);
      throw error;
    });
  cache.set(file, request);
  return request;
}

export async function loadLand() {
  const topology =
    await fetchData<Topology<{ land: GeometryCollection }>>(
      "base/land.topojson",
    );
  return feature(topology, topology.objects.land).features as Feature<
    Polygon | MultiPolygon
  >[];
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
