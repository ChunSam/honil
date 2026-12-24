import { it, expect } from "vitest";
import { toPolities } from "../src/data/loader";
import { readFileSync } from "node:fs";
import { applyOmissions, omissionNote } from "../src/data/display-omissions";
it.each([860, 878, 886, 926, 936])(
  "omits only pinned West Frankish outliers in %i",
  (year) => {
    const f = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    ).find((f) => f.properties.id === "Q46370" && !f.properties.group)!;
    if (year === 936) {
      expect(omissionNote(f.properties, true)).toBeUndefined();
      return;
    }
    const g = f.geometry;
    if (g.type !== "MultiPolygon") throw Error("missing components");
    const shown = applyOmissions([f], true)[0];
    expect(shown.geometry.coordinates).toEqual(
      g.coordinates.slice(0, year === 860 ? -4 : -3),
    );
    const changed = structuredClone(f);
    changed.geometry.coordinates.reverse();
    expect(applyOmissions([changed], true)[0]).toBe(changed);
  },
);
