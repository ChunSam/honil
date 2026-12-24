import european from "../../data-src/european-contacts.json" with { type: "json" };
import north from "./europe-1000-parts.json" with { type: "json" };
import western from "./west-1000-parts.json" with { type: "json" };
import { isOriginalOmission } from "./display-omissions.ts";
import contacts from "./europe-500-contacts.json" with { type: "json" };
import europe500 from "./europe-500-parts.json" with { type: "json" };
import parts1000 from "./south-1000-parts.json" with { type: "json" };
import original500 from "./south-500-parts.json" with { type: "json" };
import south500 from "./south-500-nodes.json" with { type: "json" };
import sea1000 from "./sea-1000-nodes.json" with { type: "json" };
import seaEarly from "./sea-500-nodes.json" with { type: "json" };
import laterNodes from "./east-1000-nodes.json" with { type: "json" };
import earlyNodes from "./east-500-nodes.json" with { type: "json" };
const parts500 = [...original500, ...parts1000];
const medievalNodes = [...earlyNodes, ...laterNodes];
import southNodes from "./south-nodes.json" with { type: "json" };
import seaNodes from "./sea-nodes.json" with { type: "json" };
import { beforeIslandTags, keepVertices } from "./roman-islands.ts";
import cuts from "../../data-src/display-cuts.json" with { type: "json" };
import type { PolityFeature } from "./loader";
import clip, { type MultiPolygon } from "polygon-clipping";
const sea500 = [...seaEarly, ...sea1000];
const nodes = [
  ...north,
  ...western,
  ...seaNodes,
  ...southNodes,
  ...medievalNodes,
  ...sea500,
  ...south500,
  ...parts500,
  ...europe500,
  ...contacts,
];
type Props = PolityFeature["properties"];
const notes = new WeakMap<Props, string>();
export const displayCutNote = (p: Props) =>
  notes.get(p) ?? notes.get(beforeIslandTags(p));
type Contact = (typeof european.rules)[number];
const contactsByOwner = new WeakMap<Props, Contact>();
const priorEurope = new WeakSet<Props>();
export function withoutEurope1000Cuts(rows: PolityFeature[]) {
  return rows.map((f) => {
    const p = f.properties;
    if (
      p.source !== "cliopatria" ||
      (p.row !== 3953 && !contactsByOwner.has(beforeIslandTags(p)))
    )
      return f;
    const properties = { ...p };
    priorEurope.add(properties);
    return { ...f, properties };
  });
}
export function contactVersions(year: number, preview = false) {
  return european.rules
    .filter((r) => (r.reviewed || preview) && r.start <= year && year <= r.end)
    .map((r) => r.id);
}
const masks = new WeakMap<Props, Props>();
export function markDisplayCuts(
  rows: PolityFeature[],
  year: number,
  preview = false,
) {
  let result = rows;
  for (const rule of cuts) {
    if ((!rule.reviewed && !preview) || year < rule.start || year > rule.end)
      continue;
    const keepIndex = rows.findIndex(
      ({ properties: p }) =>
        (Array.isArray(rule.retainRow)
          ? rule.retainRow.includes(p.row ?? -1)
          : p.row === rule.retainRow) &&
        p.id === rule.retain &&
        p.source === "cliopatria",
    );
    if (keepIndex < 0) continue;
    const i = rows.findIndex(
      ({ properties: p }) =>
        p.row !== undefined &&
        rule.rows.includes(p.row) &&
        p.id === rule.trim &&
        p.source === "cliopatria",
    );
    if (i < 0) continue;
    if (result === rows) result = rows.slice();
    const properties =
      result[i] === rows[i] ? { ...rows[i].properties } : result[i].properties;
    if (result[keepIndex] === rows[keepIndex]) {
      result[keepIndex] = {
        ...rows[keepIndex],
        properties: { ...rows[keepIndex].properties },
      };
    }
    const kept = result[keepIndex].properties;
    for (const p of [properties, kept]) {
      const existing = notes.get(p);
      notes.set(p, existing ? existing + " " + rule.note_ko : rule.note_ko);
    }
    masks.set(properties, kept);
    result[i] = { ...rows[i], properties };
  }
  for (const rule of european.rules) {
    if ((!rule.reviewed && !preview) || year < rule.start || year > rule.end)
      continue;
    const find = (id: string, row: number) =>
      rows.findIndex(
        ({ properties: p }) =>
          p.source === "cliopatria" && p.row === row && p.id === id,
      );
    const main = find(rule.trim, rule.row);
    const selected = new Set([
      main,
      ...rule.keep.map((k) => find(k.id, k.row)),
    ]);
    if (selected.has(-1)) continue;
    if (result === rows) result = rows.slice();
    for (const i of selected) {
      if (result[i] === rows[i])
        result[i] = { ...rows[i], properties: { ...rows[i].properties } };
      const p = result[i].properties;
      if (i === main) contactsByOwner.set(p, rule);
      notes.set(p, [notes.get(p), rule.note_ko].filter(Boolean).join(" "));
    }
  }
  return result;
}
const multi = (f: PolityFeature) =>
  (f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates) as MultiPolygon;
// Cliopatria 0.2.2 rows 509 and 599 contain twelve vertices on the
// original edges of 515 and 520. Quantization separates them by < 0.0000005°.
const junctions = new Map([
  [515, [76.2077641338785, 76.10434590704068]],
  [
    520,
    [
      79.83564372862139, 78.40913277633243, 77.6655260343889, 77.62259429858912,
      77.37091775083323, 76.8947215376142, 76.88834931424816, 76.79807160850257,
      76.7348106506324, 76.70142362570226,
    ],
  ],
]);
export function insertJunctions(
  ring: number[][],
  points: number[][],
  tolerance = 5e-7,
) {
  const out = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i - 1],
      b = ring[i],
      dx = b[0] - x,
      dy = b[1] - y;
    const split = points.flatMap((p) => {
      const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
      return t > 0 &&
        t < 1 &&
        Math.hypot(x + dx * t - p[0], y + dy * t - p[1]) < tolerance
        ? [{ p, t }]
        : [];
    });
    out.push(...split.sort((a, b) => a.t - b.t).map((o) => o.p), b);
  }
  return out;
}
function align(rows: PolityFeature[]) {
  const source = rows.find(
    (f) =>
      [509, 599].includes(f.properties.row ?? -1) &&
      f.properties.id === "Q62943",
  );
  if (!source) return rows;
  const outer = multi(source)[0][0];
  return rows.map((f) => {
    const keys = junctions.get(f.properties.row ?? -1);
    if (
      !keys ||
      f.properties.source !== "cliopatria" ||
      f.geometry.type !== "Polygon"
    )
      return f;
    const pts = outer
      .slice(1)
      .filter((p) => keys.includes(p[0]) && p[1] > 10 && p[1] < 12);
    const [r, ...holes] = f.geometry.coordinates;
    const ring = insertJunctions(r, pts);
    if (pts.length !== keys.length || ring.length !== r.length + keys.length)
      return f;
    return { ...f, geometry: { ...f.geometry, coordinates: [ring, ...holes] } };
  });
}
// Restore only junctions verified on the unquantized Cliopatria edges.
// The comparison renderer must keep earlier Southeast Asian splits and cuts
// even when both audits use the same rows.
const baseline = new WeakSet<Props>();
export function withoutSouthRepairs(rows: PolityFeature[]) {
  const trimmed = new Set([518, 663, 1800, 1813]);
  const targets = new Set(southNodes.map((n) => n[1]));
  const copies = new Map<Props, Props>();
  const result = rows.map((f) => {
    const p = f.properties;
    if (
      p.source !== "cliopatria" ||
      p.row === undefined ||
      (!trimmed.has(p.row) && !targets.has(p.row))
    )
      return f;
    const properties = { ...p };
    copies.set(p, properties);
    baseline.add(properties);
    return { ...f, properties };
  });
  for (const [i, f] of rows.entries()) {
    const p = f.properties,
      mask = masks.get(p);
    if (
      !mask ||
      trimmed.has(p.row ?? -1) ||
      (!copies.has(mask) && !copies.has(p))
    )
      continue;
    const properties = { ...result[i].properties };
    if (copies.has(p)) baseline.add(properties);
    masks.set(properties, copies.get(mask) ?? mask);
    result[i] = { ...result[i], properties };
  }
  return result;
}
const medievalBaseline = new WeakSet<Props>();
export function withoutMedievalNodes(rows: PolityFeature[]) {
  const targets = new Set(medievalNodes.map((n) => n[1]));
  return rows.map((row) => {
    if (
      row.properties.source !== "cliopatria" ||
      !targets.has(row.properties.row ?? -1)
    )
      return row;
    const properties = { ...row.properties };
    medievalBaseline.add(properties);
    return { ...row, properties };
  });
}
const seaBaseline = new WeakSet<Props>();
export function withoutSea500(rows: PolityFeature[]) {
  const targets = new Set([...sea500.map((n) => n[1]), 1976, 1959, 3936, 4265]);
  return rows.map((f) => {
    if (
      f.properties.source !== "cliopatria" ||
      !targets.has(f.properties.row ?? -1)
    )
      return f;
    const properties = { ...f.properties };
    seaBaseline.add(properties);
    return { ...f, properties };
  });
}
const southInteriorRows = new Set([
  3836, 4193, 4339, 4624, 4955, 5165, 5209, 3923, 4309, 4442, 3844, 4127, 3926,
  3974, 4161, 4170, 4553, 4584, 4634, 4652, 4702, 4876, 4418, 4597, 4630, 4682,
  4763, 4599, 4644, 4690, 5032, 5081, 5157,
]);
const south500Baseline = new WeakSet<Props>();
export function withoutSouth500(rows: PolityFeature[]) {
  const targets = new Set([
    ...[...south500, ...parts500].map((n) => n[1]),
    ...cuts
      .filter(
        (r) =>
          [
            "paramara-chandela-1000",
            "paramara-chandela-1210",
            "pala-chandela-1000",
            "chauhan-chaulukya-1000",
            "western-chalukya-paramara-1000",
            "sena-ganga-1072",
            "ganga-pala-1111",
            "ghurid-lohara-1202",
            "khwarazm-lohara-1206",
            "chola-pandya-1236",
            "pandya-hoysala-1241",
            "habbari-chaulukya-1000",
          ].includes(r.id) ||
          (r.start >= 500 &&
            r.end <= 999 &&
            r.id !== "funan-champa-555" &&
            r.id !== "norway-minor-866"),
      )
      .flatMap((r) => r.rows.concat(r.retainRow)),
  ]);
  return rows.map((f) => {
    if (
      f.properties.source !== "cliopatria" ||
      !targets.has(f.properties.row ?? -1)
    )
      return f;
    const properties = { ...f.properties };
    south500Baseline.add(properties);
    return { ...f, properties };
  });
}
const westernBaseline = new WeakSet<Props>();
export function withoutWestern1000(rows: PolityFeature[]) {
  return rows.map((f) => {
    if (
      f.properties.source !== "cliopatria" ||
      ![6534, 6541, 6581, 6589, 6605, 6617].includes(f.properties.row ?? -1)
    )
      return f;
    const properties = { ...f.properties };
    westernBaseline.add(properties);
    return { ...f, properties };
  });
}
const europeBaseline = new WeakSet<Props>();
export function withoutEurope500Cuts(rows: PolityFeature[]) {
  const targets = new Set([
    3088,
    3090,
    ...europe500.map((n) => n[1]),
    2838,
    2770,
    ...contacts.map((n) => n[1]),
  ]);
  return rows.map((f) => {
    if (
      f.properties.source !== "cliopatria" ||
      !targets.has(f.properties.row ?? -1)
    )
      return f;
    const properties = isOriginalOmission(f.properties)
      ? f.properties
      : { ...f.properties };
    europeBaseline.add(properties);
    return { ...f, properties };
  });
}
function restoreNodes(rows: PolityFeature[]) {
  const byRow = new Map(
    rows
      .filter((r) => r.properties.source === "cliopatria")
      .map((r) => [r.properties.row, r]),
  );
  const pending = new Map<PolityFeature, Map<string, number[]>>();
  for (const node of nodes) {
    const [s, d, x, y] = node;
    const from = byRow.get(s),
      to = byRow.get(d);
    if (
      !from ||
      !to ||
      (priorEurope.has(to.properties) && north.includes(node)) ||
      (westernBaseline.has(to.properties) && western.includes(node)) ||
      (south500Baseline.has(to.properties) &&
        (south500.includes(node) || parts500.includes(node))) ||
      (europeBaseline.has(to.properties) &&
        (europe500.includes(node) || contacts.includes(node))) ||
      (seaBaseline.has(to.properties) && sea500.includes(node)) ||
      (baseline.has(to.properties) && southNodes.includes(node)) ||
      (medievalBaseline.has(to.properties) && medievalNodes.includes(node))
    )
      continue;
    const pt = multi(from)
      .flat(2)
      .find((p) => p[0] === x && p[1] === y);
    if (!pt) continue;
    if (!pending.has(to)) pending.set(to, new Map());
    pending.get(to)!.set(pt.join(), pt);
  }
  if (!pending.size) return rows;
  return rows.map((row) => {
    const add = pending.get(row);
    if (!add) return row;
    const split = (ring: number[][]) => {
      const result = insertJunctions(ring, [...add.values()], 1e-6);
      return result;
    };
    const g = row.geometry;
    return {
      ...row,
      geometry:
        g.type === "Polygon"
          ? { ...g, coordinates: g.coordinates.map(split) }
          : { ...g, coordinates: g.coordinates.map((p) => p.map(split)) },
    };
  });
}
// Subtract all selected local components together. Keep the primary part
// in its original slot so unrelated island and peninsula indices stay stable.
function subtractContacts(
  row: PolityFeature,
  rows: PolityFeature[],
  rule: Contact,
): PolityFeature {
  const parts = multi(row).slice();
  const original = parts[rule.part];
  if (!original) return row;
  const selected: MultiPolygon = [];
  for (const k of rule.keep) {
    const f = rows.find(
      ({ properties: p }) =>
        p.source === "cliopatria" && p.row === k.row && p.id === k.id,
    );
    if (!f) return row;
    const poly = multi(f)[k.part];
    if (!poly) return row;
    selected.push(poly);
  }
  const pieces = clip.difference(original, ...selected);
  if (!pieces.length) return row;
  const source = [original, ...selected].flat();
  for (const part of pieces)
    for (const [i, ring] of part.entries()) {
      const candidates = source.filter((r) => r.length > 3);
      part[i] = candidates.reduce((r, s) => keepVertices(r, s), ring.reverse());
    }
  parts[rule.part] = pieces[0];
  parts.push(...pieces.slice(1));
  return {
    ...row,
    geometry:
      parts.length === 1
        ? { type: "Polygon", coordinates: parts[0] }
        : { type: "MultiPolygon", coordinates: parts },
  };
}
export function applyDisplayCuts(input: PolityFeature[]) {
  const rows = restoreNodes(align(input));
  return rows.map((row) => {
    const contact = contactsByOwner.get(beforeIslandTags(row.properties));
    if (contact) return subtractContacts(row, rows, contact);
    const mask =
      masks.get(row.properties) ?? masks.get(beforeIslandTags(row.properties));
    if (!mask) return row;
    const keep = rows.find(
      (r) => r.properties === mask || beforeIslandTags(r.properties) === mask,
    );
    if (!keep) return row;
    // Preserve the source vertex order of every exterior, including shared edges.
    const tver = row.properties.row === 7219 && keep.properties.row === 7213;
    const burgundy =
      row.properties.row === 1675 && keep.properties.row === 1676;
    const raetia = row.properties.row === 1685 && keep.properties.row === 1681;
    if ((tver || burgundy || raetia) && row.geometry.type === "MultiPolygon") {
      const parts = multi(row).slice();
      const index = raetia ? 4 : 3;
      const enclave = multi(keep)[raetia ? 6 : 0];
      if (
        parts[index]?.length !== 1 ||
        enclave?.length !== 1 ||
        clip.difference(enclave, parts[index]).length
      )
        return row;
      parts[index] = [...parts[index], enclave[0].slice().reverse()];
      return { ...row, geometry: { ...row.geometry, coordinates: parts } };
    }
    const thrace =
      [6534, 6617].includes(row.properties.row ?? -1) &&
      keep.properties.id === "Q12544";
    const argos =
      [6541, 6605].includes(row.properties.row ?? -1) &&
      keep.properties.id === "Q12544";
    const bagan = row.properties.row === 4265 && keep.properties.row === 3936;
    const norway = row.properties.row === 3090 && keep.properties.row === 3088;
    if (
      (thrace || argos || norway || bagan || row.properties.id === "Q11774") &&
      row.geometry.type === "MultiPolygon"
    ) {
      const index = thrace ? 3 : norway ? 4 : bagan || argos ? 2 : 1;
      const parts = multi(row).slice();
      const piece = clip.difference(parts[index], multi(keep));
      if (piece.length !== 1) return row;
      for (const ring of piece[0]) ring.reverse();
      piece[0][0] = keepVertices(piece[0][0], parts[index][0]);
      if (norway || thrace || argos)
        piece[0][0] = insertJunctions(
          piece[0][0],
          parts[index][0]
            .slice(1)
            .filter(
              (p) => !piece[0][0].some((q) => q[0] === p[0] && q[1] === p[1]),
            ),
          1e-12,
        ) as (typeof piece)[0][0];
      parts[index] = piece[0];
      return { ...row, geometry: { ...row.geometry, coordinates: parts } };
    }
    const parts = clip.difference(multi(row), multi(keep));
    if (!parts.length) return row;
    for (const part of parts) for (const ring of part) ring.reverse();
    if (
      ([
        1949, 2095, 2164, 2162, 2583, 2606, 2633, 3836, 3844, 3824, 3910,
      ].includes(row.properties.row ?? -1) ||
        row.properties.row === 1800 ||
        row.properties.row === 1813 ||
        row.properties.row === 1854 ||
        row.properties.row === 1876 ||
        [3835, 4022, 4068, 4105, 4343, 5375, 5426].includes(
          row.properties.row ?? -1,
        ) ||
        row.properties.row === 2838 ||
        row.properties.row === 1976) &&
      parts.length === 1
    )
      parts[0][0] = keepVertices(parts[0][0], multi(row)[0][0]);
    if (southInteriorRows.has(row.properties.row ?? -1)) {
      const retained = new Set(parts.flat(2).map((p) => p.join()));
      const extra = [
        ...new Map(
          multi(row)
            .flat(2)
            .filter((p) => !retained.has(p.join()))
            .map((p) => [p.join(), p]),
        ).values(),
      ];
      for (const part of parts)
        for (const [i, ring] of part.entries())
          part[i] = insertJunctions(ring, extra, 1e-12) as (typeof parts)[0][0];
    }
    if (row.properties.row === 5375 && parts.length === 1) {
      const retained = new Set(parts[0][0].map((p) => p.join()));
      parts[0][0] = insertJunctions(
        parts[0][0],
        multi(row)[0][0]
          .slice(1)
          .filter((p) => !retained.has(p.join())),
        1e-12,
      ) as (typeof parts)[0][0];
    }
    const geometry: PolityFeature["geometry"] =
      parts.length === 1
        ? { type: "Polygon", coordinates: parts[0] }
        : { type: "MultiPolygon", coordinates: parts };
    return { ...row, geometry };
  });
}
