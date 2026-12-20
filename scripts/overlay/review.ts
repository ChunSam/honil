import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Polygon, MultiPolygon, Position } from "geojson";
import type { Topology, GeometryCollection } from "topojson-specification";
import { feature } from "topojson-client";
import { findEpoch, type Epoch } from "../../src/data/epochs.ts";
import { geoIdentity, geoPath } from "d3-geo";
import { mergeYear, relabelFootprint } from "../../src/data/merge.ts";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import type { Overlay } from "../build-overlay.ts";
import type { Layers, Point } from "./assemble.ts";

type Area = Polygon | MultiPolygon;
type Comparison = { properties: { wikidata: string }; geometry: Area };
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function reviewSvg(
  overlay: Overlay,
  layers: Layers,
  places: Record<string, Point>,
  land: Area[],
  polities: Comparison[],
  year = overlay.properties.from,
) {
  const { properties: p, geometry } = overlay;
  const outlines = polities.filter((f) =>
    p.replaces.includes(f.properties.wikidata),
  );
  const selected =
    p.relabel && geometry
      ? outlines.flatMap((f) => relabelFootprint(f.geometry, geometry, p, year))
      : [];
  const ring = geometry?.coordinates[0] ?? [];
  const bounds = geometry
    ? ring
    : outlines.flatMap(({ geometry: g }) =>
        g.type === "Polygon"
          ? g.coordinates[0]
          : g.coordinates.flatMap((poly) => poly[0]),
      );
  if (!bounds.length) throw new Error("Missing comparison outline for " + p.id);
  let west = Infinity,
    east = -Infinity,
    south = Infinity,
    north = -Infinity;
  for (const [x, y] of bounds) {
    west = Math.min(west, x);
    east = Math.max(east, x);
    south = Math.min(south, y);
    north = Math.max(north, y);
  }
  const scale = Math.min(780 / (east - west), 520 / (north - south));
  const cx = (east + west) / 2,
    cy = (north + south) / 2;
  const x = (v: number) => (480 + (v - cx) * scale).toFixed(2);
  const y = (v: number) => (340 - (v - cy) * scale).toFixed(2);
  const xy = ([u, v]: Position) => x(u) + "," + y(v);
  const path = (points: Position[]) => "M" + points.map(xy).join("L");
  const area = (g: Area) =>
    (g.type === "Polygon" ? g.coordinates : g.coordinates.flat())
      .map((r) => path(r) + "Z")
      .join("");
  // Keep edges crossing the frame even when both vertices are outside it.
  function context(lines: Position[][]) {
    const dx = 480 / scale,
      dy = 300 / scale;
    let d = "";
    for (const line of lines) {
      let drawing = false;
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1],
          b = line[i];
        if (
          Math.max(a[0], b[0]) < cx - dx ||
          Math.min(a[0], b[0]) > cx + dx ||
          Math.max(a[1], b[1]) < cy - dy ||
          Math.min(a[1], b[1]) > cy + dy
        ) {
          drawing = false;
          continue;
        }
        if (!drawing) d += "M" + xy(a);
        d += "L" + xy(b);
        drawing = true;
      }
    }
    return d;
  }
  function comparison(g: Area) {
    if (!p.relabel) return area(g);
    return context(g.type === "Polygon" ? g.coordinates : g.coordinates.flat());
  }
  const markers = p.anchors.flatMap((a, i) => {
    if (a.kind === "gap") return [];
    const segment = p.segments.find((s) => s.anchor === i && !s.unsupported);
    let point: Position | undefined;
    if (a.kind === "place") point = places[a.wikidata];
    else if (segment) {
      const mid = (segment.start + segment.end) / 2;
      const left = ring[Math.floor(mid)],
        right = ring[Math.ceil(mid)];
      point = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
    }
    if (!point) return [];
    return [
      {
        point,
        name: a.name_ko ?? "해안",
        x: Number(x(point[0])),
        y: Number(y(point[1])),
      },
    ];
  });
  const occupied: { left: number; right: number; baseline: number }[] = [];
  const labels = markers.map(({ point, name, x: px, y: py }) => {
    // Approximate ink bounds at 14px. Try the other corners before accepting a collision.
    const width = 14 * name.length - 3;
    const corners = [
      [7, -6],
      [-7, -6],
      [7, 18],
      [-7, 18],
      [-14, -6],
      [14, -6],
      [-18, -14],
      [-18, -28],
    ].map(([dx, dy]) => {
      const left = px + dx - (dx < 0 ? width : 0);
      return { dx, dy, left, right: left + width, baseline: py + dy };
    });
    const label =
      corners.find(
        (c) =>
          c.left >= 0 &&
          c.right <= 960 &&
          c.baseline >= 54 &&
          c.baseline <= 636 &&
          markers.every(
            (m) =>
              m.x < c.left - 4 ||
              m.x > c.right + 4 ||
              m.y < c.baseline - 17 ||
              m.y > c.baseline + 5,
          ) &&
          occupied.every(
            (b) =>
              Math.abs(b.baseline - c.baseline) >= 17 ||
              b.right <= c.left ||
              b.left >= c.right,
          ),
      ) ?? corners[0];
    occupied.push(label);
    const align = label.dx < 0 ? ' text-anchor="end"' : "";
    return `<g transform="translate(${xy(point)})"><circle r="4"/><text x="${label.dx}" y="${label.dy}"${align} paint-order="stroke" stroke="white" stroke-width="3">${escape(name)}</text></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760" font-family="sans-serif" font-size="14">
<rect width="960" height="760" fill="white"/>
<text x="16" y="26">${escape(p.name_ko)} · 비교 연도 ${year < 0 ? "기원전 " : ""}${Math.abs(year)}년 · ${geometry ? `${p.relabel ? "청록 면 이름 변경 · 마스크 " : ""}초록 실선 근거 있음 · 빨간 점선 근거 없음 ${(p.unsupportedShare * 100).toFixed(1)}% · 보라색 Cliopatria` : "보라색 Cliopatria 영역만 삭제 · 새 경계 없음"}</text>
<svg y="40" width="960" height="600" viewBox="0 40 960 600" overflow="hidden">
<rect y="40" width="960" height="600" fill="#e1f2ff"/>
<g fill="#f4efde" fill-rule="evenodd">${land.map((g) => `<path d="${area(g)}"/>`).join("")}</g>
${selected.map((coordinates) => `<path fill="#169987" fill-opacity=".33" fill-rule="evenodd" d="${area({ type: "Polygon", coordinates })}"/>`).join("")}<g fill="none">
<path stroke="#495c66" d="${context(layers.coasts)}"/>
<path stroke="#399dd6" d="${context(layers.rivers.flatMap((r) => r.lines))}"/>
${outlines.map((f) => `<path stroke="#9553ba" stroke-width="5" ${p.relabel ? "stroke-" : ""}opacity=".65" d="${comparison(f.geometry)}"><title>${escape(f.properties.wikidata)}</title></path>`).join("")}
${p.segments.map((s) => `<path stroke-width="3" ${s.unsupported ? 'stroke="red" stroke-dasharray="7 5"' : 'stroke="#08653a"'} d="${path(ring.slice(s.start, s.end + 1))}"/>`).join("")}
</g>${labels.join("")}</svg>
${credits}</svg>`;
}

const credits = `<g font-size="12">
<text x="16" y="665">세계 역사 경계 자료는 Ed Chalstrey와 James Bennett의 <a href="https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256">Cliopatria v0.2.2</a>(<a href="https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/README.md">Seshat Global History Databank</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)를 사용했습니다.</text>
<text x="16" y="686">혼일은 원본 경계의 굴곡을 유지하고 시기별로 나누어 TopoJSON으로 변환했습니다. <a href="https://zenodo.org/records/24518977">자료 인용 정보</a> · <a href="https://doi.org/10.1038/s41597-025-04516-9">연구 논문</a></text>
<text x="16" y="707">자연 지형은 <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a>(퍼블릭 도메인), 한국어 명칭과 장소 좌표는 <a href="https://www.wikidata.org/wiki/Wikidata:Licensing">Wikidata</a>(CC0)를 사용했습니다.</text>
<text x="16" y="728">비교 대상의 경계선을 골라 등거리 원통 도법으로 표시했습니다. 혼일 (Honil), CC BY 4.0, https://github.com/ChunSam/honil</text>
</g>`;

// Show the retained neighbour and the active fill at the same scale. The
// ordinary anchor reviews only show rows explicitly replaced by the recipe.
function overlapSvg(
  year: number,
  overlay: PolityFeature,
  before: PolityFeature,
  after: PolityFeature,
) {
  const projection = geoIdentity()
    .reflectY(true)
    .fitExtent(
      [
        [30, 30],
        [426, 520],
      ],
      overlay.geometry,
    )
    .clipExtent([
      [0, 0],
      [456, 550],
    ]);
  const path = geoPath(projection);
  const panel = (
    x: number,
    title: string,
    base: PolityFeature,
  ) => `<text x="${x}" y="66" font-size="16">${title}</text>
<svg x="${x}" y="80" width="456" height="550" overflow="hidden">
<rect width="456" height="550" fill="#edf4f7"/>
<path fill="#b99add" stroke="#704296" d="${path(base.geometry)}"/>
<path fill="#009784" fill-opacity=".65" stroke="#00594d" stroke-dasharray="4 3" d="${path(overlay.geometry)}"/>
</svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760" font-family="sans-serif">
<rect width="960" height="760" fill="white"/>
<text x="16" y="31" font-size="18">${year} · ${escape(before.properties.name)} (purple) · ${escape(overlay.properties.name)} (teal) · shared fill (dark)</text>
${panel(16, "Before", before)}
${panel(488, "After", after)}
${credits}
<text font-size="12" x="16" y="747">혼일이 따로 그린 영역과 겹치는 부분은 기본 지도에서 잘라 내고 표시했습니다.</text>
</svg>`;
}

export async function writeReviews(
  root: string,
  features: Overlay[],
  layers: Layers,
  places: Record<string, Point>,
) {
  const read = async (file: string) =>
    JSON.parse(await readFile(join(root, "public/data/base", file), "utf8"));
  const epochs: (Epoch & { file: string })[] = await read("epochs.json");
  const topology: Topology<{ land: GeometryCollection }> =
    await read("land.topojson");
  const land = feature(topology, topology.objects.land);
  const dir = join(root, "docs/review/overlay");
  await mkdir(dir, { recursive: true });
  for (const f of features) {
    const { from, to, wholePartsThrough } = f.properties;
    const years = [from];
    if (wholePartsThrough !== undefined && wholePartsThrough < to)
      years.push(wholePartsThrough + 1);
    for (const year of years) {
      const epoch = findEpoch(epochs, year);
      if (!epoch && f.properties.replaces.length)
        throw new Error("No comparison epoch for " + f.properties.id);
      const polities = epoch ? toPolities(await read(epoch.file)) : [];
      const svg = reviewSvg(
        f,
        layers,
        places,
        land.features.map((f) => f.geometry as Area),
        polities,
        year,
      );
      const merged = mergeYear(polities, features, year, f.properties.theory);
      const fill = merged.find(
        (row) => row.properties.overlayId === f.properties.id,
      );
      if (fill?.properties.overlaps) {
        for (const cut of merged) {
          if (
            !cut.properties.overlaps?.some(
              (o) => o.id === fill.properties.id,
            ) ||
            cut.properties.source !== "cliopatria"
          )
            continue;
          const original = polities.find(
            (row) => row.properties.row === cut.properties.row,
          )!;
          await writeFile(
            join(dir, `overlap-${f.properties.id}-${cut.properties.row}.svg`),
            overlapSvg(year, fill, original, cut),
          );
        }
      }
      const suffix = year === from ? "" : "-" + year;
      await writeFile(join(dir, f.properties.id + suffix + ".svg"), svg);
    }
  }
}
