import { it, expect } from "vitest";
import {
  america1000Contacts,
  america1000Changed,
  america1000Masks,
} from "../scripts/boundaries/america-1000-camera";
it("includes Cozumel only at source dates", () => {
  expect(new Set(america1000Contacts.map((p) => p.join())).size).toBe(
    america1000Contacts.length,
  );
  expect(america1000Contacts).toContainEqual([20.43, -86.88]);
  expect(america1000Masks).toEqual([772]);
  for (const y of [1000, 1449, 1500]) expect(america1000Changed(y)).toBe(false);
  for (const y of [1450, 1499]) expect(america1000Changed(y)).toBe(true);
});
