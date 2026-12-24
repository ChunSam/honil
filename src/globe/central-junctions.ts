import type { PolityFeature } from "../data/loader";
import { insertJunctions } from "../data/display-cuts.ts";
// Cliopatria 0.2.2. Only these decoded vertices lie on the original
// straight edges. Both the emitting and receiving rows must match.
const centralContacts = [
  {
    target: [138],
    id: "Q727710",
    source: [161],
    from: "Q185068",
    x: [
      37.30195098289627, 38.04538644944083, 37.57574638601059,
      37.55432917589451,
    ],
  },
  {
    target: [258],
    id: "Q131802",
    source: [250, 272, 273, 277, 305],
    from: "Q148837",
    x: [
      38.524958539699696, 38.68815480024347, 38.682787846690644,
      38.63090794445063,
    ],
  },
  {
    target: [326, 337],
    id: "Q131802",
    source: [316, 355, 368, 391],
    from: "Q148837",
    x: [
      33.53698781386208, 33.77966072530421, 34.42378662827477,
      35.05026629937353,
    ],
  },
];
export function restoreCentral(rows: PolityFeature[]) {
  return restore(rows, centralContacts);
}
export function restoreWest(rows: PolityFeature[]) {
  const x = [34.499668442106184, 34.52491501980711, 36.20396570893652];
  // Urartu already supplies the fourth vertex in state 24.
  return restore(rows, [
    {
      target: [138],
      id: "Q727710",
      source: [137],
      from: "Q10914393",
      x: [...x, 38.04538644944083],
    },
    { target: [138], id: "Q727710", source: [149], from: "Q10914393", x },
  ]);
}
function restore(rows: PolityFeature[], contacts: typeof centralContacts) {
  const find = (ids: number[], id: string) =>
    rows.find(
      ({ properties: p }) =>
        p.source === "cliopatria" && p.id === id && ids.includes(p.row ?? -1),
    );
  for (const c of contacts) {
    const target = find(c.target, c.id);
    if (!target) continue;
    const source = find(c.source, c.from);
    if (!source) continue;
    const g = source.geometry;
    const pts = (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ).flatMap((poly) => poly[0].slice(1).filter(([x]) => c.x.includes(x)));
    if (pts.length !== c.x.length) continue;
    const h = target.geometry;
    let inserted = 0;
    const parts = (h.type === "Polygon" ? [h.coordinates] : h.coordinates).map(
      ([r, ...holes]) => {
        const ring = insertJunctions(r, pts, 6e-7);
        inserted += ring.length - r.length;
        return [ring, ...holes];
      },
    );
    if (inserted !== c.x.length) continue;
    const geometry =
      h.type === "Polygon"
        ? { ...h, coordinates: parts[0] }
        : { ...h, coordinates: parts };
    return rows.map((f) => (f === target ? { ...f, geometry } : f));
  }
  return rows;
}
