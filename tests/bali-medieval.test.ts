import next from "../data-src/maritime-islands.json";
import { it, expect } from "vitest";
import { createHash } from "node:crypto";
import {
  markEasternIslands,
  fitRomanIslands,
  beforeEastern,
} from "../src/data/roman-islands";
import type { PolityFeature } from "../src/data/loader";
import bali from "../data-src/bali-islands.json";
it("fits only the reviewed Bali source window in preview and preserves replay", () => {
  const rule = bali.rules[0];
  expect(
    createHash("sha256").update(JSON.stringify(rule.ring)).digest("hex"),
  ).toBe(rule.sha256);
  const f = {
    type: "Feature",
    properties: {
      id: "Q12491027",
      source: "cliopatria",
      row: 3528,
      from: 922,
      to: 1010,
    },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [114.3, -8.2],
          [115, -8.2],
          [115, -8.6],
          [114.3, -8.2],
        ],
      ],
    },
  } as PolityFeature;
  for (const y of [921, 922, 935, 999, 1000]) {
    for (const preview of [true, false]) {
      const rows = markEasternIslands([f], y, preview);
      const actual = fitRomanIslands(rows)[0];
      if (
        y >= 922 &&
        y <= 1000 &&
        (preview || (y === 1000 ? next.rules[0].reviewed : rule.reviewed))
      )
        expect(actual.geometry.coordinates).toEqual([rule.ring]);
      else expect(actual).toBe(f);
      expect(fitRomanIslands(beforeEastern(rows))).toEqual([f]);
    }
  }
  for (const props of [{ row: 3529 }, { id: "Q402580" }]) {
    const wrong = { ...f, properties: { ...f.properties, ...props } };
    expect(fitRomanIslands(markEasternIslands([wrong], 922, true))[0]).toBe(
      wrong,
    );
  }
});
