import { expect, it } from "vitest";
import { seaContacts } from "../scripts/boundaries/sea-500-camera";
it("pairs every change in the SEA ledger, including simultaneous Bali and Chandra corrections", () => {
  const changed = Array.from({ length: 105 }, (_, i) => 188 + i).filter(
    (v) => seaContacts(v).length,
  );
  expect(changed).toEqual([
    ...Array.from({ length: 14 }, (_, i) => 197 + i),
    ...Array.from({ length: 15 }, (_, i) => 278 + i),
  ]);
  expect(seaContacts(280)).toContainEqual([-8.4, 114.55]);
  expect(seaContacts(280)).toContainEqual([
    24.074291271199037, 92.14620024421157,
  ]);
  expect(seaContacts(198)).toContainEqual([11.47, 109.05]);
});
