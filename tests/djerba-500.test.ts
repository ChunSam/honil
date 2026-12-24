import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  easternNotes,
  markEasternIslands,
  beforeEastern,
  fitRomanIslands,
} from "../src/data/roman-islands";
it.each([592, 602, 623, 644, 647])(
  "isolates Djerba without changing Gozo in %i",
  (year) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const owner = markEasternIslands(rows, year, true).find(
      (f) => f.properties.id === "Q12544",
    )!;
    const notes = easternNotes(owner.properties);
    expect(notes.some((r) => r.index === 3281)).toBe(true);
    const active = year >= 602 && year <= 646;
    expect(notes.filter((r) => r.index === 878).map((r) => r.id)).toEqual(
      active ? ["byzantine-djerba-602"] : [],
    );
    const old = fitRomanIslands(beforeEastern([owner], [878]))[0].geometry
      .coordinates;
    const next = fitRomanIslands([owner])[0].geometry.coordinates;
    expect(next).toEqual(
      active ? [...old, [notes.find((r) => r.index === 878)!.ring]] : old,
    );
  },
);
