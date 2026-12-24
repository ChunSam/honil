import greek from "../data-src/greek-islands.json" with { type: "json" };
import aegean from "../data-src/aegean-islands.json" with { type: "json" };
import med from "../data-src/mediterranean-islands.json";
import { it, expect } from "vitest";
import {
  eastContacts,
  beforeEastCE,
} from "../scripts/boundaries/east-ce-camera";
import { toPolities } from "../src/data/loader";
import { mergeYear, southernMask } from "../src/data/merge";
import { easternNotes } from "../src/data/roman-islands";
import { readFileSync } from "node:fs";
it("tracks approved islands and both ends of the theory switch", () => {
  expect(eastContacts(1, [])).toHaveLength(3);
  expect(eastContacts(6, [])).toHaveLength(0);
  expect(eastContacts(479, ["goguryeo-south-han"])).toHaveLength(5);
});
it("replays the old buffer styling and removes only East Asian island marks without changing current rows", () => {
  const read = (s: string) =>
    JSON.parse(readFileSync("public/data/" + s, "utf8"));
  const rows = mergeYear(
    toPolities(read("base/480.topojson")),
    read("overlay/east-asia.geojson").features,
    480,
    new Set(["goguryeo-south-han"]),
  );
  const old = beforeEastCE(rows);
  const western = [...med.rules, ...aegean.rules, ...greek.rules].filter(
    (r) => r.reviewed && r.start <= 480 && r.end >= 480,
  );
  expect(rows.filter(southernMask)).toHaveLength(2);
  expect(old.filter(southernMask)).toHaveLength(0);
  expect(
    old.flatMap((f) => easternNotes(f.properties).map((r) => r.id)).sort(),
  ).toEqual(["anuradhapura-439-lanka", ...western.map((r) => r.id)].sort());
  expect(
    rows.flatMap((f) => easternNotes(f.properties).map((r) => r.index)).sort(),
  ).toEqual([1050, 1438, 3747, 3890, ...western.map((r) => r.index)].sort());
  expect(old).toEqual(rows);
});
