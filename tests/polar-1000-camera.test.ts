import { it, expect } from "vitest";
import {
  polarContacts,
  needsView,
} from "../scripts/boundaries/polar-1000-camera";
it("covers adjacent Greenland alerts even without local owners", () => {
  expect(needsView(0, 1)).toBe(true);
  expect(needsView(0, 0)).toBe(false);
  expect(needsView(1, 0)).toBe(true);
  expect(polarContacts).toContainEqual([70.17, 19.84]);
  expect(new Set(polarContacts.map((p) => p.join())).size).toBe(
    polarContacts.length,
  );
});
