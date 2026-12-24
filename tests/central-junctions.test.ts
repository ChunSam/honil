import { it, expect } from "vitest";
import { insertJunctions } from "../src/data/display-cuts";
it("allows the verified Black Sea displacement only when explicitly requested", () => {
  const r = [
      [33, 45],
      [35, 45],
    ],
    p = [[34, 45.00000055]];
  expect(insertJunctions(r, p)).toEqual(r);
  expect(insertJunctions(r, p, 6e-7)).toEqual([r[0], p[0], r[1]]);
  expect(insertJunctions(r, [[34, 45.00000061]], 6e-7)).toEqual(r);
});
