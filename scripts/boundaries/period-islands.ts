// List islands that the source leaves wholly blank and the coast fit paints.
// The fit follows the real shore, so an outline that ends beside an islet can
// reach it, and the detours and patches then finish the islet.
// "km" is the distance from the islet to the owner's outline in the source.
// "rival" names another country whose source outline is within 5 km of that.
// Usage: node scripts/boundaries/period-islands.ts START END
import { strict as assert } from "node:assert";
import { mkdirSync, writeFileSync } from "node:fs";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { covered, fillsOf, land, nearby, pieces } from "./bare-land.ts";
import { auditBudget } from "./budget.ts";
import { displayStates, draw } from "./states.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
const pace = auditBudget();
const whole = pieces.filter((p) => p.whole);
type Span = {
  from: number;
  to: number;
  owner: string;
  part: number;
  km: number | null;
  rival?: string;
};
type Fills = ReturnType<typeof fillsOf>;

// Kilometres from an islet's shore to each country's outline, up to a degree.
function distances(mask: number, fills: Fills) {
  const ring = land[mask][0];
  const [w, s, e, n] = bounds([[ring]]);
  const near: [number, number, number, number] = [
    w - 1.5,
    s - 1,
    e + 1.5,
    n + 1,
  ];
  const squash = Math.cos((((s + n) / 2) * Math.PI) / 180);
  const step = Math.max(1, Math.floor(ring.length / 60));
  const shore = ring.filter((_, i) => i % step === 0);
  const out = new Map<string, number>();
  for (const f of fills) {
    if (!overlaps(near, f.b)) continue;
    let best = out.get(f.id) ?? Infinity;
    const line = f.poly[0];
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1],
        [bx, by] = line[i];
      const box = [ax, ay, bx, by] as typeof near;
      if (ax > bx) [box[0], box[2]] = [bx, ax];
      if (ay > by) [box[1], box[3]] = [by, ay];
      if (!overlaps(near, box)) continue;
      const px = (bx - ax) * squash,
        py = by - ay;
      for (const [x, y] of shore) {
        const qx = (x - ax) * squash,
          qy = y - ay;
        const at = (qx * px + qy * py) / (px * px + py * py) || 0;
        const t = Math.min(1, Math.max(0, at));
        best = Math.min(best, 111 * Math.hypot(qx - t * px, qy - t * py));
      }
    }
    if (best < Infinity) out.set(f.id, best);
  }
  return out;
}
const found = new Map<string, Span[]>();
const cache = new Map<string, number>();
for (const e of displayStates(from, to)) {
  const old = fillsOf(draw(e, "before"));
  const rows = draw(e, "detours");
  const names = new Map(rows.map((f) => [f.properties.id, f.properties.name]));
  const now = fillsOf(rows);
  let count = 0;
  for (const piece of whole) {
    const share = async (fills: typeof now) => {
      const { near, key } = nearby(piece, fills);
      if (!near.length) return 0;
      let part = cache.get(key);
      if (part === undefined) {
        await pace();
        part = area(covered(piece, near)) / piece.km2;
        cache.set(key, part);
      }
      return part;
    };
    if ((await share(old)) > 1e-6) continue;
    const { near } = nearby(piece, now);
    for (const id of new Set(near.map((f) => f.id))) {
      const part = await share(now.filter((f) => f.id === id));
      if (part < 0.3) continue;
      count++;
      const list = found.get(piece.id) ?? [];
      const owner = names.get(id) ?? id;
      const last = list.filter((s) => s.owner === owner).at(-1);
      if (last && last.to === e.start - 1) last.to = e.end;
      else {
        const far = distances(Number(piece.id), old);
        const km = far.get(id);
        const rival = [...far]
          .filter(([other, d]) => other !== id && d < (km ?? 0) + 5)
          .sort((a, b) => a[1] - b[1])[0];
        list.push({
          from: e.start,
          to: e.end,
          owner,
          part: +part.toFixed(2),
          km: km === undefined ? null : +km.toFixed(1),
          ...(rival && {
            rival: `${names.get(rival[0]) ?? rival[0]} ${rival[1].toFixed(1)}`,
          }),
        });
      }
      found.set(piece.id, list);
    }
  }
  console.log(e.start, count, found.size);
}
const out = whole.flatMap((p) => {
  const spans = found.get(p.id);
  if (!spans) return [];
  const [w, s, e, n] = bounds(p.mask);
  return {
    mask: Number(p.id),
    lat: +((s + n) / 2).toFixed(3),
    lng: +((w + e) / 2).toFixed(3),
    km2: Math.round(p.km2),
    spans,
  };
});
mkdirSync("coverage/boundaries", { recursive: true });
writeFileSync(
  `coverage/boundaries/islands-${from}-${to}.json`,
  JSON.stringify(out, null, 1) + "\n",
);
console.log(out.length + " islands");
