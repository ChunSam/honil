import { geoArea } from "d3-geo";
import clipping from "polygon-clipping";
import type { PolityFeature } from "./loader";

export function remainder(
  group: PolityFeature,
  members: PolityFeature[],
  warn: (message: string) => void,
) {
  function coords({ geometry: g }: PolityFeature) {
    const parts = (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as clipping.MultiPolygon;
    if (
      !parts.length ||
      parts.some(
        (p) =>
          !p.length ||
          p.some(
            (r) =>
              r.length < 4 ||
              r.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y)),
          ),
      )
    )
      throw Error("invalid polygon");
    return parts;
  }
  try {
    const result = clipping.difference(coords(group), ...members.map(coords));
    return result.filter((part) => {
      // Quantized shared edges can leave a triangle of rounding noise.
      // Its midpoint need not lie on the great circle between its ends.
      if (part[0].length === 4) {
        const [[x, y], [a, b], [c, d]] = part[0];
        const twiceArea = (a - x) * (d - y) - (b - y) * (c - x);
        if (Math.abs(twiceArea) < 1e-12) return false;
      }
      // Planar winding can disagree with spherical winding on thin cuts.
      // Keep D3's smaller region for shells and its complement for holes.
      part.forEach((ring, i) => {
        const area = geoArea({ type: "Polygon", coordinates: [ring] });
        if (area > 2 * Math.PI === (i === 0)) ring.reverse();
      });
      return true;
    });
  } catch (error) {
    warn("cut failed " + group.properties.name + " " + String(error));
    return undefined;
  }
}

// A base array identifies an immutable decoded epoch. Recipe IDs and whole-part
// mode identify its overlay versions. Cache only the affected cuts.
const cuts = new WeakMap<
  PolityFeature,
  Map<string, PolityFeature["geometry"]>
>();

export function visibleGroups(
  base: PolityFeature[],
  effective: PolityFeature[],
  mode: string,
) {
  if (!base.some((f) => f.properties.group)) return effective;
  const originals = new Map(base.map((f) => [f.properties.row, f]));
  const byRow = new Map<number, PolityFeature[]>();
  const parents = new Map<number, PolityFeature[]>();
  const lineage = (f: PolityFeature) =>
    f.properties.lineage ??
    (f.properties.row === undefined ? [] : [f.properties.row]);
  for (const f of effective) {
    for (const i of lineage(f)) {
      const list = byRow.get(i) ?? [];
      list.push(f);
      byRow.set(i, list);
    }
    const group = f.properties.group;
    if (group)
      for (const i of group.members) {
        const list = parents.get(i) ?? [];
        list.push(f);
        parents.set(i, list);
      }
  }
  const result: PolityFeature[] = [];
  for (const f of effective) {
    const p = f.properties;
    let geometry = f.geometry;
    let residualKey: string | undefined;
    if (p.group) {
      const { members, residual } = p.group;
      // Use full effective children, never their already-subtracted caps.
      const changed =
        f !== originals.get(p.row) ||
        members.some((i) => {
          const parts = byRow.get(i);
          return parts?.length !== 1 || parts[0] !== originals.get(i);
        });
      residualKey = JSON.stringify([p.row, members, changed ? mode : null]);
      if (changed) {
        const original = originals.get(p.row)!;
        const cache = cuts.get(original) ?? new Map();
        const cached = cache.get(residualKey);
        if (cached) geometry = cached;
        else {
          const children = [
            ...new Set(members.flatMap((i) => byRow.get(i) ?? [])),
          ];
          const parts = children.length
            ? remainder(f, children, console.warn)
            : undefined;
          if (parts) geometry = { type: "MultiPolygon", coordinates: parts };
          cache.set(residualKey, geometry);
          cuts.set(original, cache);
        }
      } else if (residual)
        geometry = { type: "MultiPolygon", coordinates: residual };
      if (!geometry.coordinates.length) continue;
    }
    const context = new Set(lineage(f).flatMap((i) => parents.get(i) ?? []));
    for (const ancestor of context)
      for (const parent of parents.get(ancestor.properties.row!) ?? [])
        context.add(parent);
    result.push(
      context.size || residualKey
        ? {
            ...f,
            geometry,
            properties: { ...p, residualKey, parents: [...context] },
          }
        : f,
    );
  }
  return result;
}
