import { expect, it } from "vitest";
import { southContacts } from "../scripts/boundaries/south-500-camera";
it("pairs each South Asia state and stops the Lanka comparison at 990", () => {
  for (let v = 188; v <= 292; v++) {
    const p = southContacts(v);
    expect(p.length).toBeGreaterThan(0);
    expect(p.some(([y, x]) => y === 9.55 && x === 80.2)).toBe(v <= 289);
    expect(new Set(p.map((a) => a.join())).size).toBe(p.length);
  }
  expect(southContacts(205)).toContainEqual([
    21.7258849547001, 87.75257656220884,
  ]);
  expect(southContacts(293)).toEqual([]);
});
