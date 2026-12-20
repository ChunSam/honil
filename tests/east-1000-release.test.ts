import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { easternNotes } from "../src/data/roman-islands";
import { mergeYear } from "../src/data/merge";
import { toPolities } from "../src/data/loader";
import data from "../data-src/later-asian-islands.json";
const overlays = JSON.parse(
  readFileSync("public/data/overlay/east-asia.geojson", "utf8"),
).features;
const get = (y: number) =>
  mergeYear(
    toPolities(
      JSON.parse(readFileSync("public/data/base/" + y + ".topojson", "utf8")),
    ),
    overlays,
    y,
    new Set(),
  );
it("includes all independently reviewed later assignments in normal mode", () => {
  expect(data.rules.filter((r) => r.reviewed)).toHaveLength(119);
  expect(
    get(1000).flatMap((f) =>
      easternNotes(f.properties).filter((r) => r.id.startsWith("later-")),
    ),
  ).toHaveLength(23);
});
