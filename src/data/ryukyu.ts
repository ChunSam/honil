import data from "../../data-src/ryukyu-islands.json" with { type: "json" };
import { shiftIslandParts } from "./roman-islands.ts";
import type { PolityFeature } from "./loader.ts";

export function ryukyuRule(year: number, preview = false) {
  return data.rules.find(
    (r) => (preview || r.reviewed) && r.start <= year && year <= r.end,
  );
}

// Keep the raw graph intact. Only the displayed source feature loses components.
export function divideRyukyu(
  rows: PolityFeature[],
  year: number,
  preview = false,
) {
  const rule = ryukyuRule(year, preview);
  if (!rule || rows.some((f) => f.properties.id === "Q28025")) return rows;
  const i = rows.findIndex(
    ({ properties: p }) =>
      p.source === "cliopatria" &&
      p.id === rule.owner &&
      p.row === rule.row &&
      p.from === rule.start &&
      p.to === rule.end,
  );
  if (i < 0) return rows;
  const f = rows[i],
    g = f.geometry;
  if (g.type !== "MultiPolygon" || g.coordinates.length !== rule.count)
    return rows;
  const offset = rule.owner === "Q4401247" ? 1 : 0;
  const masks = rule.indices.map(
    (k) => data.parts[String(k) as keyof typeof data.parts],
  );
  for (const [j, mask] of masks.entries()) {
    const part = g.coordinates[offset + j];
    if (part.length !== 1 || !part[0].length) return rows;
    for (const axis of [0, 1]) {
      const values = mask[0].map((p) => p[axis]);
      const lo = Math.min(...values),
        hi = Math.max(...values);
      const actual = part[0].map((p) => p[axis]);
      if (
        Math.abs(Math.min(...actual) - lo) > 0.2 ||
        Math.abs(Math.max(...actual) - hi) > 0.2
      )
        return rows;
    }
  }
  const coordinates = g.coordinates.slice();
  coordinates.splice(offset, masks.length);
  if (
    offset &&
    !coordinates[0][0].every(([x, y]) => 120 < x && x < 122 && 14 < y && y < 15)
  )
    return rows;
  const out = rows.slice();
  out[i] = {
    ...f,
    geometry: { ...g, coordinates },
    properties: offset
      ? f.properties
      : shiftIslandParts(f.properties, masks.length),
  };
  out.push({
    type: "Feature",
    geometry: { type: "MultiPolygon", coordinates: masks },
    properties: {
      id: "Q28025",
      wikidata: "Q28025",
      wikipedia: "Ryukyu Kingdom",
      name: "Ryukyu Kingdom",
      from: rule.start,
      to: rule.end,
      polityFrom: 1429,
      polityTo: 1608,
      source: "overlay",
      lineage: [rule.row],
      overlayId: rule.id,
      confidence: 1,
      reviewed: rule.reviewed,
      note_ko:
        "원본에서 다른 나라에 묶인 섬을 류큐국으로 구분했습니다. 현대 해안선을 사용했으며 당시 지배 범위는 불확실합니다. 1608년은 이 표시의 마지막 해입니다.",
      sources: [
        {
          title: "일본 외무성 · 오키나와의 역사",
          url: rule.source,
          license: "참고 자료",
        },
        { title: "Natural Earth", url: data.coast, license: "Public domain" },
      ],
    },
  });
  return out;
}
