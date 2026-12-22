import { inFitPeriod } from "../data/fit-periods.ts";
import { fitPockets } from "../data/coastal-pockets.ts";
import { fitPeninsula } from "../data/peninsula.ts";
import { applyOmissions } from "../data/display-omissions.ts";
import { fillIslandGroups } from "../data/island-groups.ts";
import { applyCoastDetours } from "../data/coast-detours.ts";
import { fitRomanIslands } from "../data/roman-islands.ts";
import { restoreCentral, restoreWest } from "./central-junctions.ts";
import { applyDisplayCuts } from "../data/display-cuts.ts";
import { geoArea } from "d3-geo";
import { firstCrossing } from "./ring-check.ts";
import type { Position } from "geojson";
import type { PolityFeature } from "../data/loader";
import type { CoastAtlas } from "./world-coast";
import { southernMask, clipSouthernDisplay } from "../data/merge.ts";
import {
  displayKeys,
  displayBorders,
  beforeRounding,
} from "./border-display.ts";

// Use the same overview in both zoom levels so changing detail never moves
// the political boundary. The ocean mesh clips the result at full zoom.
export function isLand(atlas: CoastAtlas, x: number, y: number) {
  if (x < -180 || x >= 180 || y < -90 || y >= 90) return false;
  const i = Math.floor((x + 180) * 2),
    j = Math.floor((y + 90) * 2);
  const tile = atlas.overview[Math.floor(j / 20) * 36 + Math.floor(i / 20)];
  const cell = typeof tile === "number" ? tile : tile[(j % 20) * 20 + (i % 20)];
  if (typeof cell === "number") return cell === 1;
  const [points, faces] = cell;
  const u = (x + 180 - i / 2) * 1e6,
    v = (y + 90 - j / 2) * 1e6;
  function side(a: number, b: number) {
    return (
      (points[a] - u) * (points[b + 1] - v) -
      (points[a + 1] - v) * (points[b] - u)
    );
  }
  for (let k = 0; k < faces.length; k += 3) {
    const a = faces[k] * 2,
      b = faces[k + 1] * 2,
      c = faces[k + 2] * 2;
    const s = side(a, b),
      t = side(b, c),
      r = side(c, a);
    if ((s >= 0 && t >= 0 && r >= 0) || (s <= 0 && t <= 0 && r <= 0))
      return true;
  }
  return false;
}

// Fit every open shore only in periods whose whole map has been checked.
export const fitsWholeCoast = inFitPeriod;

type Edge = { a: Position; b: Position; ring?: Position[] };
type Land = (x: number, y: number) => boolean;

// Restrict each change to one water-to-water crossing at a time. Never bridge
// multiple landfalls, fill an entire unassigned island or move a junction.
export function shoreFit(
  features: PolityFeature[],
  land: Land,
  pilot = false,
  peninsula: "current" | "baseline" | "preEurope500" = "current",
): PolityFeature[] {
  const masks = features.map(southernMask);
  if (masks.some(Boolean)) {
    const base = features.map(
      (f, i) => masks[i]?.row ?? beforeRounding.get(f) ?? f,
    );
    const fitted = shoreFit(displayBorders(base), land, pilot, peninsula);
    return fitted.map((f, i) => {
      const mask = masks[i];
      if (!mask) return f;
      const clipped = clipSouthernDisplay(f, mask);
      displayKeys.set(clipped, JSON.stringify(clipped.geometry.coordinates));
      return clipped;
    });
  }
  const grid = new Map<number, Edge[]>();
  const rings = (g: PolityFeature["geometry"]) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  function visit(
    a: Position,
    b: Position,
    pad: number,
    fn: (id: number) => boolean,
  ) {
    const right = Math.floor(Math.max(a[0], b[0]) + pad),
      top = Math.floor(Math.max(a[1], b[1]) + pad);
    for (let x = Math.floor(Math.min(a[0], b[0]) - pad); x <= right; x++)
      for (let y = Math.floor(Math.min(a[1], b[1]) - pad); y <= top; y++)
        if (fn(x * 256 + y)) return true;
    return false;
  }
  function add(a: Position, b: Position, ring?: Position[]) {
    const edge = { a, b, ring };
    visit(a, b, 0, (id) => {
      const list = grid.get(id) ?? [];
      list.push(edge);
      grid.set(id, list);
      return false;
    });
  }
  for (const f of features)
    for (const poly of rings(f.geometry))
      for (const ring of poly)
        for (let i = 1; i < ring.length; i++) add(ring[i - 1], ring[i], ring);
  // When a new island cuts an existing segment, sample the untouched
  // mainland on the original grid. Keep only complete patches inside
  // this surviving fragment. Newly introduced coast edges stay fixed.
  function fit(
    a: Position,
    b: Position,
    ring: Position[],
    parents?: Position[][],
  ) {
    if (!parents) return sample(a, b, ring, 0, 1, a, b);
    for (const parent of parents)
      for (let i = 1; i < parent.length; i++) {
        const start = parent[i - 1],
          end = parent[i];
        const dx = end[0] - start[0],
          dy = end[1] - start[1],
          len = Math.hypot(dx, dy);
        if (len < 0.08 || len > 2) continue;
        const along = (p: Position) =>
          ((p[0] - start[0]) * dx + (p[1] - start[1]) * dy) / (len * len);
        const on = (p: Position) =>
          Math.abs((p[0] - start[0]) * dy - (p[1] - start[1]) * dx) <=
          1e-10 * len;
        if (!on(a) || !on(b)) continue;
        const lo = along(a),
          hi = along(b);
        if (lo >= -1e-10 && hi <= 1 + 1e-10 && hi > lo)
          return sample(start, end, ring, lo, hi, a, b);
      }
  }
  function sample(
    a: Position,
    b: Position,
    ring: Position[],
    from: number,
    to: number,
    fragmentA: Position,
    fragmentB: Position,
  ) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy);
    if (
      len < 0.08 ||
      len > 2 ||
      Math.abs(a[1]) > 80 ||
      land(a[0], a[1]) ||
      land(b[0], b[1])
    )
      return;
    const n = Math.ceil(len / 0.025);
    const point = (i: number, h: number) => [
      a[0] + (dx * i) / n - (dy * h) / len,
      a[1] + (dy * i) / n + (dx * h) / len,
    ];
    const dry = (i: number, h: number) => {
      const p = point(i, h);
      return land(p[0], p[1]);
    };
    const path: Position[] = [];
    for (let i = 1; i < n; i++) {
      if (!dry(i, 0)) continue;
      let last = i;
      while (last + 1 < n && dry(last + 1, 0)) last++;
      const part = crossing(i, last);
      if (part) path.push(...part);
      i = last;
    }
    return path.length ? path : undefined;
    function crossing(first: number, last: number) {
      let height = 0;
      const lo = first - 0.9,
        hi = last + 0.9;
      if (lo / n < from || hi / n > to) return;
      const path = [point(lo, 0)];
      for (let i = first; i <= last; i++) {
        let h = 0.01;
        while (h < 0.125 && dry(i, h)) h += 0.01;
        if (h >= 0.125) return;
        if (!dry(i, h + 0.01)) h += 0.01;
        height = Math.max(height, h);
        path.push(point(i, h));
      }
      path.push(point(hi, 0));
      const left = (lo * len) / n,
        right = (hi * len) / n;
      // Exclude any segment entering the swept rectangle, including another
      // country's edge, a hole, or an earlier adjustment in this frame.
      const blocked = visit(
        a,
        b,
        height,
        (id) =>
          grid.get(id)?.some((e) => {
            if (e.a === fragmentA && e.b === fragmentB) return false;
            const u =
              ((e.a[0] - a[0]) * dx) / len + ((e.a[1] - a[1]) * dy) / len;
            const v =
              ((e.b[0] - a[0]) * dx) / len + ((e.b[1] - a[1]) * dy) / len;
            if (Math.max(u, v) < left || Math.min(u, v) > right) return false;
            const p = ((e.a[1] - a[1]) * dx - (e.a[0] - a[0]) * dy) / len;
            const q = ((e.b[1] - a[1]) * dx - (e.b[0] - a[0]) * dy) / len;
            if (Math.max(p, q) < -1e-8 || Math.min(p, q) > height) return false;
            if (u === v) return true;
            const slope = (q - p) / (v - u);
            const low = p + (Math.max(left, Math.min(u, v)) - u) * slope;
            const high = p + (Math.min(right, Math.max(u, v)) - u) * slope;
            return (
              Math.max(low, high) >= -1e-8 && Math.min(low, high) <= height
            );
          }) ?? false,
      );
      if (blocked) return;
      for (let i = 1; i < path.length; i++) add(path[i - 1], path[i], ring);
      return path;
    }
  }
  // Ground inside another country's claim is not an open shore, even when
  // that country's edges are too far away to stop the bank.
  type Claim = { f: PolityFeature; poly: Position[][]; box: number[] };
  // Large claims fill many one-degree cells, so index the boxes by row only.
  const claims = new Map<number, Claim[]>();
  if (pilot)
    for (const f of features)
      for (const poly of rings(f.geometry)) {
        const box = ringBox(poly[0]);
        for (let y = Math.floor(box[1]); y <= box[3]; y++) {
          const row = claims.get(y) ?? [];
          row.push({ f, poly, box });
          claims.set(y, row);
        }
      }
  const held = (p: Position, f: PolityFeature) =>
    claims
      .get(Math.floor(p[1]))
      ?.some(
        ({ f: other, poly: [outer, ...holes], box }) =>
          other !== f &&
          p[0] > box[0] &&
          p[0] < box[2] &&
          p[1] > box[1] &&
          p[1] < box[3] &&
          inside(p, outer) &&
          !holes.some((h) => inside(p, h)),
      ) ?? false;
  // Follow an uninterrupted bank outward from sampled dry edges. Use a
  // bisector at original vertices. Keep junctions pinned and bound the
  // displacement by clearance to unrelated borders, including other rings.
  function bank(
    r: Position[],
    patches: Map<number, Position[]>,
    blocked: Position[],
    f: PolityFeature,
  ) {
    const n = r.length - 1;
    const result: Position[] = [];
    const fixed = new Set<Position>();
    let moved = false;
    // Entering a claim passes near its edge, so test only where a bank starts.
    let free = false;
    for (let i = 0; i < n; i++) {
      const prev = r[(i + n - 1) % n],
        a = r[i],
        b = r[i + 1];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy);
      const before = Math.hypot(a[0] - prev[0], a[1] - prev[1]);
      if (!len || !before || len > 5 || Math.abs(a[1]) > 80 || patches.has(i)) {
        result.push(a, ...(patches.get(i) ?? []));
        continue;
      }
      const steps = Math.ceil(len / 0.04);
      const segment: Position[] = [];
      let adjusted = false;
      for (let j = 0; j < steps; j++) {
        const x = a[0] + (dx * j) / steps,
          y = a[1] + (dy * j) / steps;
        const p = j ? [x, y] : a;
        let u = -dy / len,
          v = dx / len;
        if (!j) {
          u -= (a[1] - prev[1]) / before;
          v += (a[0] - prev[0]) / before;
          const length = Math.hypot(u, v);
          if (length < 0.4) {
            segment.push(p);
            continue;
          }
          u /= length;
          v /= length;
        }
        if (
          blocked.some(([u, v]) => Math.hypot(x - u, y - v) < 0.25) ||
          !land(x, y)
        ) {
          segment.push(p);
          continue;
        }
        let h = 0.015;
        while (h < 0.245 && land(x + h * u, y + h * v)) h += 0.015;
        if (h >= 0.245) {
          segment.push(p);
          continue;
        }
        for (
          let k = 0;
          k < 3 && !land(x + (h + 0.015) * u, y + (h + 0.015) * v);
          k++
        )
          h += 0.015;
        const close = visit(
          p,
          p,
          h * 2,
          (id) =>
            grid.get(id)?.some((e) => {
              if (
                e.ring === r ||
                (e.a === a && e.b === b) ||
                (e.b === a && e.a === prev) ||
                (e.a === b && e.b === r[(i + 2) % n])
              )
                return false;
              const s = e.b[0] - e.a[0],
                t = e.b[1] - e.a[1];
              const f = Math.min(
                1,
                Math.max(
                  0,
                  ((x - e.a[0]) * s + (y - e.a[1]) * t) / (s * s + t * t) || 0,
                ),
              );
              const away = (x - e.a[0] - f * s) * u + (y - e.a[1] - f * t) * v;
              if (away > 0.04) return false;
              return (
                (x - e.a[0] - f * s) ** 2 + (y - e.a[1] - f * t) ** 2 <=
                (h + 0.022) ** 2
              );
            }) ?? false,
        );
        if (
          close ||
          Math.abs(x + h * u) >= 180 ||
          (!free && held([x + h * u, y + h * v], f))
        ) {
          free = false;
          fixed.add(p);
          segment.push(p);
          continue;
        }
        free = true;
        segment.push([x + h * u, y + h * v]);
        adjusted = true;
      }
      if (adjusted) {
        result.push(...segment);
        moved = true;
      } else result.push(a);
    }
    if (!moved) return r;
    result.push(result[0]);
    return trimBends(result, fixed);
  }
  const fitted = features.map((f) => {
    const p = f.properties;
    if (
      p.source !== "cliopatria" ||
      p.group ||
      p.baseSegments ||
      p.relabel ||
      (!pilot && p.parents?.length)
    )
      return f;
    let changed = false;
    const shores = rings(f.geometry).map(([outer]) => outer);
    const fitPart = ([outer, ...holes]: Position[][], index: number) => {
      const out = [outer[0]];
      const patches = new Map<number, Position[]>();
      for (let i = 1; i < outer.length; i++) {
        const patch = fit(outer[i - 1], outer[i], outer, p.coastParents);
        if (patch && (!pilot || patch.every(([x]) => Math.abs(x) <= 180))) {
          patches.set(i - 1, patch);
          out.push(...patch);
          changed = true;
        }
        out.push(outer[i]);
      }
      if (!pilot) return [out, ...holes];
      // Retry without moving the neighbourhood of each conflict. If the
      // loop persists, discard the trial rather than cutting across a border.
      const blocked: Position[] = [];
      let shore = bank(outer, patches, blocked, f);
      for (let k = 0; k < 8 && shore !== outer; k++) {
        const hit = firstCrossing(shore);
        if (
          !hit ||
          hit.every((p) => blocked.some((q) => q[0] === p[0] && q[1] === p[1]))
        )
          break;
        blocked.push(...hit);
        shore = bank(outer, patches, blocked, f);
      }
      // A simple ring can still be inside out. D3 would interpret that as
      // the entire globe outside the island. Reject shrinking trials too.
      const area = (ring: Position[]) =>
        geoArea({ type: "Polygon", coordinates: [ring] });
      const valid = (r: Position[]) =>
        r.length >= 4 &&
        area(r) <= 2 * Math.PI &&
        area(r) >= area(outer) &&
        !firstCrossing(r);
      // Separate pieces of one country can share a delta. Pin the shore
      // beside the other piece instead of painting the same ground twice.
      const siblings = (r: Position[]) =>
        shores.filter((s, j) => j !== index && touchesRing(r, s));
      if (shore !== outer) {
        const near = siblings(shore).flat();
        if (near.length && near.length < 500)
          shore = bank(outer, patches, [...blocked, ...near], f);
      }
      if (shore !== outer && valid(shore) && !siblings(shore).length) {
        changed = true;
        shores[index] = shore;
        for (let j = 1; j < shore.length; j++)
          add(shore[j - 1], shore[j], outer);
        return [shore, ...holes];
      }
      return [
        out.length !== outer.length && !valid(out) ? outer : out,
        ...holes,
      ];
    };
    // Let the mainland move first, so a small neighbour yields to it.
    const source = rings(f.geometry);
    const parts: Position[][][] = [];
    for (const index of source
      .map((_, i) => i)
      .sort((a, b) => source[b][0].length - source[a][0].length))
      parts[index] = fitPart(source[index], index);
    if (!changed) return f;
    const g = f.geometry;
    const geometry =
      g.type === "Polygon"
        ? { ...g, coordinates: parts[0] }
        : { ...g, coordinates: parts };
    const result = { type: f.type, id: f.id, properties: p, geometry };
    displayKeys.set(result, JSON.stringify(geometry.coordinates));
    return result;
  });
  const islands = fitRomanIslands(
    restoreWest(restoreCentral(applyDisplayCuts(fitted))),
  );
  const coast = applyOmissions(
    peninsula === "baseline"
      ? islands
      : fitPeninsula(islands, undefined, pilot, peninsula !== "preEurope500"),
  );
  const final = applyCoastDetours(
    fillIslandGroups(peninsula === "current" ? fitPockets(coast) : coast),
  );
  for (const [i, f] of final.entries())
    if (f !== fitted[i])
      displayKeys.set(f, JSON.stringify(f.geometry.coordinates));
  return final;
}
// Countries with hundreds of islands compare each pair of pieces.
const ringBoxes = new WeakMap<Position[], number[]>();
function ringBox(r: Position[]) {
  let found = ringBoxes.get(r);
  if (!found) {
    let [w, s] = r[0],
      [e, n] = r[0];
    for (const [x, y] of r) {
      w = Math.min(w, x);
      e = Math.max(e, x);
      s = Math.min(s, y);
      n = Math.max(n, y);
    }
    ringBoxes.set(r, (found = [w, s, e, n]));
  }
  return found;
}
function inside([x, y]: Position, r: Position[]) {
  let odd = false;
  for (let i = 1; i < r.length; i++) {
    const [u, v] = r[i - 1],
      [c, d] = r[i];
    if (v > y !== d > y && x < ((c - u) * (y - v)) / (d - v) + u) odd = !odd;
  }
  return odd;
}
// True when two rings cross or one contains the other.
function touchesRing(a: Position[], b: Position[]) {
  const p = ringBox(a),
    q = ringBox(b);
  const w = Math.max(p[0], q[0]),
    s = Math.max(p[1], q[1]),
    e = Math.min(p[2], q[2]),
    n = Math.min(p[3], q[3]);
  if (w >= e || s >= n) return false;
  const local = (r: Position[]) =>
    r.slice(1).flatMap((v, i) => {
      const u = r[i];
      return Math.max(u[0], v[0]) > w &&
        Math.min(u[0], v[0]) < e &&
        Math.max(u[1], v[1]) > s &&
        Math.min(u[1], v[1]) < n
        ? [[u, v]]
        : [];
    });
  const side = (p: Position, q: Position, t: Position) =>
    (q[0] - p[0]) * (t[1] - p[1]) - (q[1] - p[1]) * (t[0] - p[0]);
  const edges = local(b);
  if (
    local(a).some(([p, q]) =>
      edges.some(
        ([u, v]) =>
          side(p, q, u) * side(p, q, v) < 0 &&
          side(u, v, p) * side(u, v, q) < 0,
      ),
    )
  )
    return true;
  // Without a crossing, one vertex decides whether a ring holds the other.
  return inside(a[0], b) || inside(b[0], a);
}
// Adjacent samples may cross in a concave turn. Trim only a local loop
// of moved samples. Never discard a fixed anchor or a distant ring section.
function trimBends(points: Position[], fixed: Set<Position>) {
  const out: Position[] = [];
  for (const b of points) {
    while (out.length >= 3) {
      const a = out[out.length - 1];
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      let hit = false;
      for (let i = out.length - 2; i > 0 && i > out.length - 32; i--) {
        if (fixed.has(out[i + 1])) break;
        const c = out[i - 1],
          d = out[i];
        const sx = d[0] - c[0],
          sy = d[1] - c[1];
        const det = dx * sy - dy * sx;
        if (!det) continue;
        const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / det;
        const u = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / det;
        if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
        if (fixed.has(d)) break;
        out.length = i;
        out.push([a[0] + dx * t, a[1] + dy * t]);
        hit = true;
        break;
      }
      if (!hit) break;
    }
    out.push(b);
  }
  return out;
}
