import type { Location } from "./geography";
import built from "./small-zones.json" with { type: "json" };

// Towns that the source draws many times too large. The map gives their cells
// to the land around and marks the place instead.
export type SmallZone = {
  id: string;
  ko: string;
  lat: number;
  lng: number;
  wikidata: string;
  area_km2?: number;
  reviewed: boolean;
  note_ko: string;
  sources: { title: string; url: string }[];
  holders: {
    id: string;
    name: string;
    from: number;
    to: number;
    // The country that this holder belonged to.
    under?: { id: string; name: string };
  }[];
};
export type ZoneLocation = Location & { zone: SmallZone };
let zones: SmallZone[] = built;
let preview = import.meta.env?.VITE_FRAGMENT_PREVIEW === "1";
let located = new Map<string, ZoneLocation>();
export function setZones(next: SmallZone[] = built, drafts = false) {
  zones = next;
  preview = drafts;
  located = new Map();
}
export const holdersAt = (zone: SmallZone, year: number) =>
  zone.holders.filter((h) => h.from <= year && year <= h.to);

// The same object each time, because markers are kept by identity.
function locate(zone: SmallZone): ZoneLocation {
  let item = located.get(zone.id);
  if (!item) {
    const { id, ko, lat, lng, wikidata } = zone;
    item = {
      id,
      ko,
      lat,
      lng,
      zone,
      region: "",
      aliases: [],
      rank: 1,
      source: `https://www.wikidata.org/wiki/${wikidata}#P625`,
    };
    located.set(id, item);
  }
  return item;
}
export const zonesAt = (year: number) =>
  zones
    .filter((z) => (z.reviewed || preview) && holdersAt(z, year).length)
    .map(locate);
