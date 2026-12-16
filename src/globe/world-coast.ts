import { geoDistance } from "d3-geo";

// Ten-degree tiles, ordered west to east from the South Pole.
// A mixed half-degree cell stores local coordinates and two triangle lists.
export type Cell = 0 | 1 | [number[], number[], number[]];
export type CoastTile = 0 | 1 | Cell[];
export function tileBounds(id: number) {
  return [(id % 36) * 10 - 180, Math.floor(id / 36) * 10 - 90];
}
export function visibleTiles(lat: number, lng: number, radius: number) {
  const tiles: number[] = [];
  for (let id = 0; id < 648; id++) {
    const [west, south] = tileBounds(id);
    if (south > lat + radius || south + 10 < lat - radius) continue;
    // A tile lies within eight angular degrees of its center.
    if (
      (geoDistance([lng, lat], [west + 5, south + 5]) * 180) / Math.PI <=
      radius + 8
    )
      tiles.push(id);
  }
  return tiles;
}

export type CoastAtlas = { overview: CoastTile[]; detail: number[] };

// Angular footprint of the diagonal ray, capped at the visible horizon.
export function viewRadius(
  altitude: number,
  fov: number,
  aspect: number,
  zoom: number,
) {
  const distance = 1 + altitude;
  const angle = Math.atan(
    (Math.tan((fov * Math.PI) / 360) * Math.hypot(1, aspect)) / zoom,
  );
  const radius =
    distance * Math.sin(angle) >= 1
      ? Math.acos(1 / distance)
      : Math.asin(distance * Math.sin(angle)) - angle;
  return (radius * 180) / Math.PI + 1;
}
