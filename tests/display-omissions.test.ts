import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { applyOmissions, beforeOmissions } from "../src/data/display-omissions";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import { displayBorders } from "../src/globe/border-display";
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/base/" + file, "utf8"));
const atlas = read("coast.json");
it.each([387, 390, 394, 395, 402, 407])(
  "removes only the pinned Later Yan triangle in %i",
  (year) => {
    const rows = toPolities(read(year + ".topojson"));
    const shown = shoreFit(displayBorders(beforeOmissions(rows)), (x, y) =>
      isLand(atlas, x, y),
    );
    const target = shown.find((f) => f.properties.id === "Q1534482")!;
    expect(target.geometry.coordinates.length).toBe(year < 394 ? 3 : 2);
    expect(applyOmissions(shown, true)).toBe(shown);
    const baseline = rows.find((f) => f.properties.id === "Q1534482")!;
    const candidate = { ...target, properties: baseline.properties };
    const current = shown.map((f) => (f === target ? candidate : f));
    const after = applyOmissions(current, true);
    for (const [i, f] of shown.entries()) {
      if (f !== target) expect(after[i]).toBe(f);
      else
        expect(after[i].geometry.coordinates).toEqual(
          f.geometry.coordinates.slice(0, -1),
        );
    }
    expect(applyOmissions(current, false)).toEqual(after);
    expect(
      shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y)),
    ).toEqual(after);
    const other = structuredClone(candidate);
    other.geometry.coordinates.reverse();
    expect(applyOmissions([other], true)[0]).toBe(other);
  },
);
