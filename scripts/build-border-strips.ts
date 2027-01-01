// Carry borders on to the shore, and close narrow slits between countries.
// Where the outlines of two or more countries stop short of the coast, or leave
// a slit between them, the blank ground under 12 km wide is divided: every
// point goes to the nearest outline. Blank ground under 20 km wide between one
// country and the sea goes to that country. From 1946 on, the present border
// divides the ground where it runs between the same countries. The shares are stored as coast
// patches.
// Usage: node scripts/build-border-strips.ts [--part START END]
// Run after build-coast-patches.ts. Join the parts with join-coasts.ts strips.
import { mkdirSync, writeFileSync } from "node:fs";
import type { MultiPolygon, Pair, Polygon } from "polygon-clipping";
import { locate, type CoastDetours } from "../src/data/coast-detours.ts";
import loaded from "../src/data/coast-detours.json" with { type: "json" };
import { FIT_PERIODS } from "../src/data/fit-periods.ts";
import held from "../src/data/held-islands.json" with { type: "json" };
import { firstCrossing } from "../src/globe/ring-check.ts";
import {
  alongBorder,
  divideStrip,
  meetsSea,
} from "./boundaries/divide-strip.ts";
import {
  bare,
  fillsOf,
  nearby,
  pieces,
  thickness,
} from "./boundaries/bare-land.ts";
import { presentCountries } from "./boundaries/present-countries.ts";
import { joinTiles } from "./boundaries/join-tiles.ts";
import { partFile, partYears } from "./boundaries/resume.ts";
import { displayStates, draw } from "./boundaries/states.ts";
import { area, bounds, overlaps } from "./remaining/measure.ts";

const NARROW = 1.2,
  WIDE = 12,
  // Ground between one country and the sea may be this wide.
  SHORE = 20,
  OPEN = 40,
  // From here on, try the present border before the nearest outline.
  TODAY = 1946;
const countries = (await presentCountries()).map(
  ({ geometry: g, properties }) => {
    const land = (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
    return { id: properties.WIKIDATAID, land, b: bounds(land) };
  },
);
const data = loaded as unknown as CoastDetours;
const part = partYears(process.argv);
const plan = (part ? [part] : FIT_PERIODS).flatMap(([a, b]) =>
  displayStates(a, b),
);
// The owner of these islands is open in some years, so never extend it here.
const doubtful = new Set(held.islands.map(({ mask }) => String(mask)));
type Gap = { poly: Polygon; wide: number; edge: boolean };
type Share = { id: string; poly: Polygon };
const tiles = new Map<string, Gap[]>();
const divided = new Map<string, Share[]>();
const patches = [...(data.patches ?? [])] as Polygon[];
const known = new Map(patches.map((p, i) => [JSON.stringify(p), i]));
const states: CoastDetours["states"] = [];
const report = new Map<string, object>();
const onTile = (poly: Polygon) =>
  poly[0].some(
    ([x, y], i) =>
      i > 0 &&
      ((x === poly[0][i - 1][0] && x % 4 === 0) ||
        (y === poly[0][i - 1][1] && y % 4 === 0)),
  );
function round(poly: Polygon): Polygon {
  for (let digits = 6; ; digits++) {
    const out = poly.map((r) =>
      r.map(([x, y]): Pair => [+x.toFixed(digits), +y.toFixed(digits)]),
    );
    if (digits > 9 || !out.some((r) => firstCrossing(r))) return out;
  }
}
for (const e of plan) {
  const fills = fillsOf(draw(e, "detours"));
  const whole: Gap[] = [],
    cut = new Map<string, Gap[]>();
  for (const piece of pieces) {
    if (doubtful.has(piece.id.split("/")[0])) continue;
    const { near, key } = nearby(piece, fills);
    if (!near.length) continue;
    let gaps = tiles.get(key);
    if (!gaps) {
      gaps = bare(piece, near)
        .filter((g) => area([g]) >= 0.5)
        // A mostly blank island is no strip: its owner needs evidence.
        .filter((g) => !piece.whole || area([g]) < piece.km2 / 2)
        .map((poly) => ({
          poly,
          wide: thickness(poly, 40),
          edge: !piece.whole && onTile(poly),
        }));
      tiles.set(key, gaps);
    }
    const root = piece.id.split("/")[0];
    for (const g of gaps)
      if (g.edge) cut.set(root, [...(cut.get(root) ?? []), g]);
      else whole.push(g);
  }
  // Join ground that a tile line cut. Where one part is broad, judge each
  // part alone. Open blank land rules out everything that is joined to it.
  for (const list of cut.values())
    for (const { poly, parts } of joinTiles(list, OPEN))
      if (parts.some((g) => g.wide >= WIDE)) whole.push(...parts);
      else whole.push({ poly, edge: true, wide: thickness(poly, 40) });
  const rows: Record<string, number[]> = {};
  for (const { poly: gap, wide } of whole) {
    if (wide < NARROW || wide >= SHORE) continue;
    const box = bounds([gap]);
    const reach: typeof box = [
      box[0] - 1e-4,
      box[1] - 1e-4,
      box[2] + 1e-4,
      box[3] + 1e-4,
    ];
    const near = fills.filter((f) => overlaps(reach, f.b));
    const key = JSON.stringify(gap) + near.map((f) => f.key).join("|");
    let shares = divided.get(key);
    if (!shares) {
      const sides = near.filter((f) =>
        gap[0].some((p) => f.poly.some((r) => locate(r, p) >= 0)),
      );
      shares = [];
      const ids = new Set(sides.map((f) => f.id));
      if (ids.size === 1 ? meetsSea(gap, sides) : ids.size && wide < WIDE) {
        shares = (
          ids.size > 1 && e.start >= TODAY
            ? alongBorder(
                gap,
                divideStrip(gap, sides),
                countries.filter((c) => overlaps(box, c.b)),
              )
            : divideStrip(gap, sides)
        )
          .filter((s) => area([s.poly]) >= 0.01)
          .map(({ id, poly }) => ({ id, poly: round(poly) }));
        report.set(
          box.map((v) => v.toFixed(2)).join() + sides.map((f) => f.id),
          {
            year: e.start,
            km2: Math.round(area([gap])),
            wide: +wide.toFixed(1),
            box: box.map((v) => +v.toFixed(2)),
            owners: shares.map((s) => [s.id, Math.round(area([s.poly]))]),
          },
        );
      }
      divided.set(key, shares);
    }
    for (const { id, poly } of shares) {
      const k = JSON.stringify(poly);
      let index = known.get(k);
      if (index === undefined) {
        index = patches.push(poly) - 1;
        known.set(k, index);
      }
      (rows[id] ??= []).push(index);
    }
  }
  const old = data.states.find(
    (s) => e.start >= s.from && e.start <= s.to && s.theory === e.theory,
  );
  const all: Record<string, number[]> = structuredClone(old?.patches ?? {});
  for (const [id, list] of Object.entries(rows))
    all[id] = [...(all[id] ?? []), ...list];
  states.push({
    from: e.start,
    to: e.end,
    ...(e.theory && { theory: e.theory }),
    rows: old?.rows ?? {},
    patches: all,
  });
  console.log(e.start, e.theory ?? "", Object.values(rows).flat().length);
}
mkdirSync("coverage/boundaries", { recursive: true });
const name = part ? "-" + part.join("-") : "";
writeFileSync(
  part ? partFile("strips", ...part) : "src/data/coast-detours.json",
  JSON.stringify({ ...data, patches, states }) + "\n",
);
writeFileSync(
  `coverage/boundaries/border-strips${name}.json`,
  JSON.stringify([...report.values()], null, 1),
);
console.log(report.size + " strips divided");
