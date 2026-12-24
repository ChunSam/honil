import { it, expect } from "vitest";
import { america500Contacts } from "../scripts/boundaries/america-500-camera";
it("covers the ninth painted island, both detached components and three coastal maxima", () => {
  for (const p of [
    [17.7, -88.12],
    [17.29, -94.81],
    [20.375, -96.83],
    [18.75, -91.25],
    [18.75, -95.75],
    [16.25, -98.25],
  ])
    expect(america500Contacts).toContainEqual(p);
  expect(new Set(america500Contacts.map((p) => p.join()))).toHaveLength(
    america500Contacts.length,
  );
});
