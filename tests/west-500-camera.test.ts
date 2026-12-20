import { it, expect } from "vitest";
import { west500Contacts } from "../scripts/boundaries/west-500-camera";
it("pairs Samos transitions, both delta islands and the northern extension", () => {
  for (let y = 500; y <= 999; y++) {
    const p = west500Contacts(y);
    expect(new Set(p.map((a) => a.join())).size).toEqual(p.length);
    expect(p).toContainEqual([37.75, 26.84]);
    expect(p).toContainEqual([30, 48.06]);
    expect(p).toContainEqual([29.8, 48.2]);
    expect(p.some((a) => a[0] === 41.73)).toBe(y >= 947);
  }
});
