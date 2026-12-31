import type { Position } from "geojson";
import type { PolityFeature } from "../data/loader";

type Corner = {
  owner: PolityFeature;
  a: Position;
  p: Position;
  b: Position;
  // Seen on other edges too, so it keeps its shape.
  fixed: boolean;
  shared: boolean;
  radius: number;
  curve?: Position[];
  // Another corner on the same meridian.
  next?: Corner;
};

const same = (a: Position, b: Position) => a[0] === b[0] && a[1] === b[1];
const cell = (v: number) => Math.floor(v * 4);
const limit = 0.06;

function touches({ p, radius }: Corner, a: Position, b: Position) {
  if (!radius || same(p, a) || same(p, b)) return false;
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const t = Math.min(
    1,
    Math.max(
      0,
      ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy) || 0,
    ),
  );
  return (
    (a[0] + t * dx - p[0]) ** 2 + (a[1] + t * dy - p[1]) ** 2 <= radius ** 2
  );
}

// In Cliopatria 0.2.2 row 56 ends on the interior of a straight edge
// of row 52. Rounding the three points separately creates a thin overlap.
// Reuse the decoded end point, without snapping any nearby unrelated line.
const sharedXiaCorner = [115.30020810723681, 34.441473179267];
function restoreJunction(features: PolityFeature[]) {
  const xia = features.find(
    (f) => f.properties.row === 52 && f.properties.id === "Q169705",
  );
  if (!xia || xia.geometry.type !== "Polygon") return features;
  const shang = features.find(
    (f) => f.properties.row === 56 && f.properties.id === "Q128938",
  );
  if (!shang || shang.geometry.type !== "Polygon") return features;
  const start = sharedXiaCorner;
  const end = [114.84145181688626, 34.280954570713426];
  const junction = [115.2036807957403, 34.407698600185704];
  const [ring, ...holes] = xia.geometry.coordinates;
  const j = ring.findIndex(
    (p, i) => i + 1 < ring.length && same(p, start) && same(ring[i + 1], end),
  );
  if (j < 0) return features;
  const other = shang.geometry.coordinates[0];
  const point = other.find(
    (p, i) =>
      i + 1 < other.length && same(p, junction) && same(other[i + 1], start),
  );
  if (!point) return features;
  const split = [...ring.slice(0, j + 1), point, ...ring.slice(j + 1)];
  const result = {
    ...xia,
    geometry: { ...xia.geometry, coordinates: [split, ...holes] },
  };
  displayKeys.set(result, result.geometry.coordinates);
  return features.map((f) => (f === xia ? result : f));
}

// Only round exact reversed pairs. A third visit, a T junction or an
// independently styled edge must never yield a one-sided change.
export const beforeRounding = new WeakMap<PolityFeature, PolityFeature>();
export function displayBorders(features: PolityFeature[]) {
  features = restoreJunction(features);
  // By longitude, because writing coordinates out as keys is slow.
  const corners: Corner[] = [];
  const meridians = new Map<number, Corner>();
  const find = (p: Position) => {
    let c = meridians.get(p[0]);
    while (c && c.p[1] !== p[1]) c = c.next;
    return c;
  };
  const rings: Position[][] = [];
  for (const f of features) {
    const g = f.geometry,
      props = f.properties;
    const eligible =
      props.source === "cliopatria" &&
      !props.group &&
      !props.baseSegments &&
      !props.relabel &&
      !props.parents?.length;
    for (const ring of g.type === "Polygon"
      ? g.coordinates
      : g.coordinates.flat()) {
      rings.push(ring);
      const n = ring.length - 1;
      for (let i = 0; i < n; i++) {
        const a = ring[(i + n - 1) % n],
          p = ring[i],
          b = ring[i + 1];
        const prev = find(p);
        if (!prev) {
          const corner: Corner = {
            owner: f,
            a,
            p,
            b,
            fixed: !eligible,
            shared: false,
            radius: 0,
            curve: undefined,
            next: meridians.get(p[0]),
          };
          corners.push(corner);
          meridians.set(p[0], corner);
        } else if (
          eligible &&
          !prev.fixed &&
          !prev.shared &&
          prev.owner !== f &&
          same(prev.a, b) &&
          same(prev.b, a)
        )
          prev.shared = true;
        else prev.fixed = true;
      }
    }
  }
  // Keep the two cuts on every edge disjoint. Reject corners close to
  // unrelated segments, including the opposite side of a narrow enclave.
  const grid = new Map<number, Corner[]>();
  for (const c of corners) {
    if (c.fixed || !c.shared) continue;
    // Splitting the T must not make its neighbouring source corner
    // newly eligible for a display curve.
    if (
      same(c.p, sharedXiaCorner) &&
      [52, 56].includes(c.owner.properties.row ?? -1)
    )
      continue;
    const { a, p, b } = c;
    const x = a[0] - p[0],
      y = a[1] - p[1],
      u = b[0] - p[0],
      v = b[1] - p[1];
    const l = Math.hypot(x, y),
      r = Math.hypot(u, v);
    const cos = (x * u + y * v) / (l * r);
    if (
      Math.min(l, r) < 0.01 ||
      Math.max(l, r) > 1 ||
      cos < -0.97 ||
      cos > 0.25
    )
      continue;
    c.radius = Math.min(limit, 0.46 * l, 0.46 * r);
    const key = cell(p[0]) * 1024 + cell(p[1]);
    const list = grid.get(key) ?? [];
    list.push(c);
    grid.set(key, list);
  }
  if (!grid.size) return features;
  for (const ring of rings)
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1],
        b = ring[i];
      const right = cell(Math.max(a[0], b[0]) + limit),
        top = cell(Math.max(a[1], b[1]) + limit);
      for (let x = cell(Math.min(a[0], b[0]) - limit); x <= right; x++)
        for (let y = cell(Math.min(a[1], b[1]) - limit); y <= top; y++) {
          const nearby = grid.get(x * 1024 + y);
          if (nearby)
            for (const c of nearby) if (touches(c, a, b)) c.radius = 0;
        }
    }
  for (const list of grid.values())
    for (const c of list) {
      const { p, a, b, radius } = c;
      if (!radius) continue;
      const cut = (q: Position) =>
        radius / Math.hypot(q[0] - p[0], q[1] - p[1]);
      const l = cut(a),
        r = cut(b);
      c.curve = [0, 0.25, 0.5, 0.75, 1].map((t) =>
        [0, 1].map(
          (i) =>
            p[i] + l * (1 - t) ** 2 * (a[i] - p[i]) + r * t * t * (b[i] - p[i]),
        ),
      );
    }
  return features.map((f) => {
    let changed = false;
    function draw(ring: Position[]) {
      const out: Position[] = [];
      for (const p of ring.slice(0, -1)) {
        const c = find(p);
        if (!c?.curve) out.push(p);
        else {
          changed = true;
          out.push(...(c.owner === f ? c.curve : c.curve.slice().reverse()));
        }
      }
      if (out.length) out.push(out[0]);
      return out;
    }
    const g = f.geometry;
    const geometry =
      g.type === "Polygon"
        ? { ...g, coordinates: g.coordinates.map(draw) }
        : { ...g, coordinates: g.coordinates.map((poly) => poly.map(draw)) };
    if (!changed) return f;
    const result = {
      type: f.type,
      id: f.id,
      properties: f.properties,
      geometry,
    };
    beforeRounding.set(result, f);
    displayKeys.set(result, geometry.coordinates);
    return result;
  });
}

// Adjacent features may change even when the original row is unchanged.
// Kept as coordinates: only a possible reuse needs the comparison.
export const displayKeys = new WeakMap<
  PolityFeature,
  PolityFeature["geometry"]["coordinates"]
>();
