import { displayKeys } from "./border-display";
import type { PolityFeature } from "../data/loader";
import { sameCoordinates } from "../data/ring-box.ts";

export function materialKey(p: PolityFeature["properties"]) {
  // The two contemporary Kushan records share a colour but have separate panels.
  if (
    !p.group &&
    p.source === "cliopatria" &&
    p.id === "Q25979" &&
    (p.row === 1279 || p.row === 1284)
  )
    return "kushan:" + p.row;
  return p.group ? "group:" + p.id : p.id;
}

// globe.gl retains the triangulated mesh when the feature object survives an update.
export function createPolityReuse() {
  let previous = new Map<string, PolityFeature[]>();
  return (features: PolityFeature[]) => {
    const current = new Map<string, PolityFeature[]>();
    const used = new Set<PolityFeature>();
    const result = features.map((feature) => {
      // build-epochs encodes all rows once and only reindexes arcs per epoch,
      // so the same Cliopatria row has identical geometry across epochs.
      const {
        id,
        name,
        from,
        to,
        row,
        parents,
        residualKey,
        overlayId,
        lineage,
      } = feature.properties;
      const key = JSON.stringify([
        feature.id,
        overlayId,
        row,
        id,
        name,
        from,
        to,
        lineage,
        residualKey,
        parents?.map((p) => p.properties.row),
      ]);
      const matches = current.get(key) ?? [];
      let match = previous.get(key)?.[matches.length] ?? feature;
      // A cached input can itself have been reused for an earlier duplicate.
      if (!sameCoordinates(displayKeys.get(match), displayKeys.get(feature)))
        match = feature;
      if (used.has(match)) {
        match = {
          type: "Feature",
          properties: feature.properties,
          geometry: feature.geometry,
        };
      }
      used.add(match);
      matches.push(match);
      current.set(key, matches);
      return match;
    });
    previous = current;
    return result;
  };
}
