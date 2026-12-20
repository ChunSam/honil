import { it, expect } from "vitest";
import { maritimeContacts } from "../scripts/boundaries/sea-1000-camera";
it("separates the nine Pala views and Bagan case from island coverage", () => {
  const all = Array.from({ length: 69 }, (_, i) =>
    maritimeContacts(293 + i),
  ).flat();
  expect(all.filter(([, x]) => x < 100)).toHaveLength(19);
  expect(all.filter(([, x]) => x > 100)).toHaveLength(252);
  expect(maritimeContacts(301)).toContainEqual([19.1, 94.83]);
  expect(maritimeContacts(292)).toEqual([]);
  expect(maritimeContacts(362)).toEqual([]);
});
