import { it, expect } from "vitest";
import { southLater } from "../scripts/boundaries/south-1000-camera";
it("bounds nominal Lanka and Kutch comparison cameras", () => {
  for (let v = 293; v <= 361; v++) {
    const p = southLater(v);
    expect(p).toContainEqual(expect.any(Array));
    expect(new Set(p.map((a) => a.join())).size).toBe(p.length);
    expect(p.some(([y, x]) => y === 6.49 && x === 81.66)).toBe(
      [304, 305, 306, 307, 313].includes(v),
    );
  }
  for (const v of [317, 318])
    expect(southLater(v)).toContainEqual([23.825, 68.71]);
  for (const v of [292, 362]) expect(southLater(v)).toEqual([]);
});
