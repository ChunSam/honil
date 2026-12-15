import { readFileSync, existsSync } from "node:fs";
import { geoArea } from "d3-geo";
import { it, expect } from "vitest";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";

const dir = "public/data/base/";
const read = (file: string) => JSON.parse(readFileSync(dir + file, "utf8"));
it.skipIf(!existsSync(dir + "epochs.json"))(
  "bounds rendered areas in every built epoch",
  () => {
    const failures = new Set<string>();
    const epochs = read("epochs.json");
    expect(epochs).toHaveLength(506);
    for (const { file, start } of epochs) {
      const base = toPolities(read(file));
      for (const f of mergeYear(base, [], start, null)) {
        const { row, name, group } = f.properties;
        const area = geoArea(f.geometry);
        const original = group
          ? geoArea(base.find((g) => g.properties.row === row)!.geometry)
          : area;
        if (!(area <= 2 * Math.PI && area <= original + 1e-12))
          failures.add(row + " " + name);
      }
    }
    expect([...failures]).toEqual([]);
  },
  60000,
);
