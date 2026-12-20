import { it, expect } from "vitest";
import {
  west1000Contacts,
  beforeWest1000,
} from "../scripts/boundaries/west-1000-camera";
import { readFileSync } from "node:fs";
import { mergeYear } from "../src/data/merge";
import { toPolities } from "../src/data/loader";
import { displayCutNote } from "../src/data/display-cuts";
import { easternNotes } from "../src/data/roman-islands";
it("checks transitions, split parts and both disputed overlaps from consistent positions", () => {
  expect(new Set(west1000Contacts.map((a) => a.join())).size).toBe(
    west1000Contacts.length,
  );
  for (const p of [
    [37.61, 22.64],
    [41.21, 28.32],
    [37.75, 26.84],
    [40.16, 25.86],
    [37.03, 27.43],
    [30.48, 49.04],
    [29.8, 48.2],
  ])
    expect(west1000Contacts).toContainEqual(p);
});
it("removes the Argos and Crete changes only on the comparison side", () => {
  const base = toPolities(
    JSON.parse(readFileSync("public/data/base/1402.topojson", "utf8")),
  );
  const rows = mergeYear(base, [], 1402, new Set());
  const first = beforeWest1000(rows);
  const props = (x: typeof rows) =>
    x.find((f) => f.properties.id === "Q4948")!.properties;
  expect(displayCutNote(props(first))).toBeUndefined();
  expect(easternNotes(props(first))).toEqual([]);
  expect(displayCutNote(props(rows))).toBeDefined();
  expect(easternNotes(props(rows)).length).toBeGreaterThan(0);
});
