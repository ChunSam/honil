import { it, expect } from "vitest";
import { sam1000Contacts } from "../scripts/boundaries/sam-1000-camera";
it("checks Puná and all four isolated source rings", () => {
  expect(new Set(sam1000Contacts.map((p) => p.join())).size).toBe(
    sam1000Contacts.length,
  );
  for (const p of [
    [-2.85, -80.09],
    [-7.429, -79.28],
    [-3.25, -79.763],
    [-10.772, -75.339],
    [-2.736, -79.604],
  ])
    expect(sam1000Contacts).toContainEqual(p);
});
