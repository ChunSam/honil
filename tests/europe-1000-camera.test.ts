import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mergeYear } from "../src/data/merge";
import { toPolities } from "../src/data/loader";
import { displayCutNote } from "../src/data/display-cuts";
import { easternNotes } from "../src/data/roman-islands";
import {
  beforeEurope1000,
  europe1000Contacts,
} from "../scripts/boundaries/europe-1000-camera";
it("isolates this batch from the Argos and Crete repairs", () => {
  const base = toPolities(
    JSON.parse(readFileSync("public/data/base/1402.topojson", "utf8")),
  );
  const rows = mergeYear(base, [], 1402, new Set());
  const old = beforeEurope1000(rows);
  const props = (a: typeof rows) =>
    a.find((f) => f.properties.id === "Q4948")!.properties;
  expect(displayCutNote(props(old))).toBeDefined();
  expect(easternNotes(props(old))).toEqual(easternNotes(props(rows)));
  expect(easternNotes(props(old)).length).toBeGreaterThan(0);
  expect(
    old.flatMap((f) => easternNotes(f.properties)).some((r) => r.index === 25),
  ).toBe(false);
  expect(
    rows.flatMap((f) => easternNotes(f.properties)).some((r) => r.index === 25),
  ).toBe(true);
});
it("frames Menorca, Sicily, Tver and both sides of Provence", () => {
  for (const xy of [
    [39.91, 3.94],
    [37.5, 14],
    [56.86, 35.91],
    [43.42, 4.9],
    [43.31, 6],
  ])
    expect(europe1000Contacts).toContainEqual(xy);
  expect(new Set(europe1000Contacts.map((p) => p.join())).size).toEqual(
    europe1000Contacts.length,
  );
});
