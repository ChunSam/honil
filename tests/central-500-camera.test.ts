import { expect, it } from "vitest";
import { central500Contacts } from "../scripts/boundaries/central-500-camera";
it("covers the connected and separated Hamdanid shapes only during their local appearance", () => {
  for (const y of [946, 1000])
    expect(central500Contacts(y)).not.toContainEqual([41.8, 48.3]);
  for (const y of [947, 980, 990, 999])
    expect(central500Contacts(y)).toContainEqual([41.8, 48.3]);
  expect(central500Contacts(676)).toContainEqual([34.61, 126.32]);
});
