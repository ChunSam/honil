import tunisian from "../data-src/tunisian-islands.json" with { type: "json" };
import maltese from "../data-src/maltese-islands.json" with { type: "json" };
import greek from "../data-src/greek-islands.json" with { type: "json" };
import italian from "../data-src/italian-balearic-islands.json" with { type: "json" };
import aegean from "../data-src/aegean-islands.json" with { type: "json" };
import med from "../data-src/mediterranean-islands.json";
import { fitRomanIslands } from "../src/data/roman-islands";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { markEasternIslands, easternNotes } from "../src/data/roman-islands";
import { toPolities } from "../src/data/loader";
it("limits CE island repairs to the selected owner, period and review status", () => {
  const base = toPolities(
    JSON.parse(readFileSync("public/data/base/1.topojson", "utf8")),
  );
  const ids = (year: number, preview: boolean) =>
    markEasternIslands(base, year, preview).flatMap((f) =>
      easternNotes(f.properties).map((r) => r.id),
    );
  expect(ids(1, true).sort()).toEqual([
    "anuradhapura-1-lanka",
    "empire-andros-ce",
    "empire-chergui-ce",
    "empire-chios-ce",
    "empire-corsica-ce",
    "empire-crete-ce",
    "empire-cyprus-ce",
    "empire-djerba-ce",
    "empire-elba-ce",
    "empire-gharbi-ce",
    "empire-gozo-ce",
    "empire-ikaria-ce",
    "empire-kefalonia-ce",
    "empire-kos-ce",
    "empire-kythera-ce",
    "empire-kythnos-ce",
    "empire-lemnos-ce",
    "empire-lesbos-ce",
    "empire-mallorca-ce",
    "empire-malta-ce",
    "empire-menorca-ce",
    "empire-naxos-ce",
    "empire-rhodes-ce",
    "empire-sardinia-ce",
    "empire-sicily-ce",
    "empire-skyros-ce",
    "empire-tinos-ce",
    "empire-zakynthos-ce",
    "han-1-dongshan",
    "han-1-lantau",
    "han-1-zhoushan",
  ]);
  expect(ids(6, true)).toEqual(["anuradhapura-1-lanka"]);
  expect(ids(1, false).sort()).toEqual([
    "anuradhapura-1-lanka",
    ...[
      ...med.rules,
      ...aegean.rules,
      ...italian.rules,
      ...greek.rules,
      ...tunisian.rules,
      ...maltese.rules,
    ]
      .filter((r) => r.reviewed && r.start === 1)
      .map((r) => r.id)
      .sort(),
    "han-1-dongshan",
    "han-1-lantau",
    "han-1-zhoushan",
  ]);
});
it("retains the Polygon type for a single-island polity", () => {
  const base = toPolities(
    JSON.parse(readFileSync("public/data/base/263.topojson", "utf8")),
  ).filter((f) => f.properties.id === "Q28057");
  const marked = markEasternIslands(base, 263);
  const after = fitRomanIslands(marked)[0];
  expect(after.geometry.type).toBe("Polygon");
  expect(after.geometry).not.toEqual(base[0].geometry);
  expect(easternNotes(marked[0].properties).map((r) => r.id)).toEqual([
    "tamna-263-jeju",
  ]);
  expect(markEasternIslands(base, 500, true)).toEqual(base);
});
import { displayVersions } from "../src/data/merge";
import { createEpochSwitcher } from "../src/timeline/switcher";
it("refreshes within the 476 epoch when the Song island period ends", async () => {
  const shown: number[] = [];
  const select = createEpochSwitcher(
    [{ start: 476, end: 479 }],
    async () => null,
    (_, year) => shown.push(year),
    (year) => displayVersions([], year, null),
  );
  for (const year of [476, 478, 479, 478]) await select(year);
  expect(shown).toEqual([476, 479, 478]);
});
import { shoreFit, isLand } from "../src/globe/shore-fit";
import { displayBorders } from "../src/globe/border-display";
it("keeps remote mainland vertices when joining Lantau", () => {
  const source = toPolities(
    JSON.parse(readFileSync("public/data/base/1.topojson", "utf8")),
  );
  const atlas = JSON.parse(readFileSync("public/data/base/coast.json", "utf8"));
  const show = (year: number) =>
    shoreFit(displayBorders(markEasternIslands(source, year)), (x, y) =>
      isLand(atlas, x, y),
    ).find((f) => f.properties.id === "Q7209")!.geometry;
  const before = show(6),
    after = show(1);
  if (before.type !== "MultiPolygon" || after.type !== "MultiPolygon")
    throw Error();
  const remote = (ring: number[][]) =>
    new Set(ring.filter(([x]) => x < 110).map((p) => p.join()));
  expect(remote(after.coordinates[2][0])).toEqual(
    remote(before.coordinates[2][0]),
  );
});
