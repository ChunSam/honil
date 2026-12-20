import { it, expect } from "vitest";
import {
  africa1000Contacts,
  africa1000Changed,
  africa1000Masks,
} from "../scripts/boundaries/africa-1000-camera";
it("includes both archipelagos and holds the straits transitions", () => {
  expect(new Set(africa1000Contacts.map((p) => p.join())).size).toBe(
    africa1000Contacts.length,
  );
  expect(africa1000Contacts).toContainEqual([28.14, -17.19]);
  expect(africa1000Masks).toHaveLength(12);
  for (const y of [1000, 1138, 1279, 1304, 1385, 1406, 1500])
    expect(africa1000Changed(y)).toBe(false);
  for (const y of [1139, 1278, 1305, 1384, 1407, 1414, 1499])
    expect(africa1000Changed(y)).toBe(true);
});
