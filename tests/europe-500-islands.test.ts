import { expect, it } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("excludes conquest windows, split ownership and the end of the study", () => {
  const islands = (y: number) =>
    islandVersions(y, true).filter((k) => k.startsWith("island:med-"));
  expect(islands(500).length).toBeGreaterThan(5);
  for (const y of [499, 1000]) expect(islands(y)).toEqual([]);
  for (const [y, id] of [
    [535, "sicily"],
    [827, "sicily"],
    [870, "sardinia"],
    [725, "corsica"],
    [707, "mallorca"],
    [902, "menorca"],
    [910, "elba"],
  ] as const)
    expect(islands(y).some((k) => k.includes(id))).toBe(false);
  for (const y of [500, 536, 600, 824])
    expect(islands(y).some((k) => k.includes("sicily"))).toBe(true);
});
