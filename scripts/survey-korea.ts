import { readFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { toPolities, type PolityFeature } from "../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../src/data/merge.ts";
import { displayName } from "../src/data/names.ts";
import { polityColor } from "../src/globe/colors.ts";
import { intersectsRegion } from "./audit-region.ts";

function read(path: string) {
  return JSON.parse(readFileSync(path, "utf8"));
}
const dokdo = read("data-src/places-ko.json").find(
  (place: { ko: string }) => place.ko === "독도",
);
const points: Record<string, [number, number]> = {
  서울: [126.978, 37.566],
  평양: [125.76, 39.04],
  개성: [126.55, 37.97],
  함흥: [127.54, 39.92],
  회령: [129.75, 42.433333333333],
  신의주: [124.4, 40.1],
  신의주SE: [124.45, 40.05],
  제주: [126.55, 33.38],
  울릉도: [130.85639, 37.50111],
  독도: [dokdo.lng, dokdo.lat],
  Yanji: [129.51, 42.91],
  Tsushima: [129.33, 34.42],
  Shenyang: [123.43, 41.8],
  Vladivostok: [131.88, 43.12],
  부산: [129.075, 35.18],
  Kyushu: [130.7, 32.8],
};
const names = read("public/data/names/ko.json");
const overlays = runtimeOverlays(
  read("public/data/overlay/east-asia.geojson").features,
  false,
);
const legend = new Set<string>();
function survey(rows: PolityFeature[]) {
  const hits = Object.values(points).map(() => [] as string[]);
  const ids = new Set<string>();
  for (const { geometry, properties: p } of rows) {
    if (!intersectsRegion(geometry, [123, 32, 132.5, 43.5])) continue;
    ids.add(p.id);
    legend.add(
      [
        p.id,
        p.originalName ?? p.name,
        p.relabel ? p.name : displayName(p.id, p.name, names),
        polityColor(p.id),
      ].join(" | "),
    );
    const parts =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.coordinates;
    parts.forEach((coordinates, i) => {
      Object.values(points).forEach((point, j) => {
        if (geoContains({ type: "Polygon", coordinates }, point))
          hits[j].push(p.id + "." + i);
      });
    });
  }
  if (new Set([...ids].map(polityColor)).size !== ids.size)
    throw new Error("Regional fill collision: " + [...ids].join(", "));
  return (
    hits.map((h) => h.join("+") || "-").join(" ") +
    " | " +
    [...ids].sort().join(" ")
  );
}
console.log("Start End Layer", Object.keys(points).join(" "), "| Regional IDs");
for (const { start, end, file } of read("public/data/base/epochs.json")) {
  if (end < 1455) continue;
  const base = toPolities(read("public/data/base/" + file));
  const merged = mergeYear(base, overlays, Math.max(1455, start), null);
  console.log(start, end, "base", survey(base));
  if (base !== merged) console.log(start, end, "merged", survey(merged));
}
console.log([...legend].sort().join("\n"));
