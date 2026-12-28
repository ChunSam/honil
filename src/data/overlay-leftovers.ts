import clip, { type MultiPolygon, type Ring } from "polygon-clipping";
import { geoArea } from "d3-geo";
import recipes from "../../data-src/overlay-leftovers.json" with { type: "json" };
import type { PolityFeature } from "./loader";
import { splitEdges } from "./split-edges.ts";

// An overlay follows its own coast, so cutting it out of a source outline can
// leave strips of the old owner between the overlay and the sea.
export type Leftover = {
  id: string;
  overlay: string;
  from: string;
  max_km2: number;
  reviewed: boolean;
  // Land of the old owner on the overlay's side of a known line.
  cut?: number[][];
};
let rules: Leftover[] = recipes;
let preview = import.meta.env?.VITE_FRAGMENT_PREVIEW === "1";
export function setLeftovers(next: Leftover[] = recipes, drafts = false) {
  rules = next;
  preview = drafts;
}
const shown = () => rules.filter((r) => r.reviewed || preview);
export const leftoverVersions = (overlays: string[]) =>
  shown().flatMap((r) => (overlays.includes(r.overlay) ? [r.id] : []));

const parts = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
const shape = (list: MultiPolygon): PolityFeature["geometry"] =>
  list.length === 1
    ? { type: "Polygon", coordinates: list[0] }
    : { type: "MultiPolygon", coordinates: list };
const km2 = (coordinates: MultiPolygon[number]) =>
  geoArea({ type: "Polygon", coordinates }) * 6371 ** 2;

export function joinLeftovers(rows: PolityFeature[]) {
  let result = rows;
  for (const rule of shown()) {
    const o = result.findIndex((f) => f.properties.overlayId === rule.overlay);
    const b = result.findIndex(
      (f) =>
        f.properties.id === rule.from && f.properties.source === "cliopatria",
    );
    if (o < 0 || b < 0) continue;
    const own = parts(result[o]),
      all = parts(result[b]);
    const small = all.filter(
      (p) =>
        km2(p) <= rule.max_km2 &&
        // Only a strip that lies against the overlay, not an island beyond.
        clip.union(own, p).length <= own.length,
    );
    const cut = rule.cut && [rule.cut as Ring];
    const beyond = cut
      ? all.filter(
          (p) => !small.includes(p) && clip.intersection(p, cut).length,
        )
      : [];
    if (small.length + beyond.length === 0 || small.length === all.length)
      continue;
    const moved: MultiPolygon = [
      ...small,
      ...beyond.flatMap((p) => clip.intersection(p, cut!)),
    ];
    // Close the hairlines that rounding leaves along the old cut.
    const joined = clip
      .union(own, ...moved)
      .map((p) =>
        p
          .filter((ring, i) => !i || km2([ring.slice().reverse()]) > 1)
          .map((ring) => ring.slice().reverse()),
      ) as MultiPolygon;
    const left = all.flatMap((p) => {
        if (small.includes(p)) return [];
        if (!beyond.includes(p)) return [p];
        // Clipping drops shared vertices along straight distant borders.
        const points = p.flat();
        return clip
          .difference(p, cut!)
          .map((q) =>
            q.map((ring) => splitEdges(ring.slice().reverse(), points)),
          );
      }),
      kept = new Set(left.flat(2).map(String));
    const { baseSegments } = result[b].properties;
    if (result === rows) result = rows.slice();
    result[o] = { ...result[o], geometry: shape(joined) };
    result[b] = {
      ...result[b],
      geometry: shape(left),
      properties: {
        ...result[b].properties,
        baseSegments: baseSegments
          ?.filter((path) => path.some((q) => kept.has(String(q))))
          .flatMap((path) =>
            cut ? outside(path as Ring, cut[0], left) : [path],
          ),
      },
    };
  }
  return result;
}

// The stretches of a border line that the cut leaves in place.
function outside(path: Ring, cut: Ring, left: MultiPolygon) {
  const found: Ring[] = [];
  let run: Ring | undefined;
  const line = splitEdges(path, left.flat(2));
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [c, d] = line[i],
      x = (a + c) / 2,
      y = (b + d) / 2;
    let within = false;
    for (let j = 1; j < cut.length; j++) {
      const [e, f] = cut[j - 1],
        [g, h] = cut[j];
      if (f > y !== h > y && x < ((g - e) * (y - f)) / (h - f) + e)
        within = !within;
    }
    if (within) {
      run = undefined;
      continue;
    }
    if (!run) found.push((run = [line[i - 1]]));
    run.push(line[i]);
  }
  return found;
}
