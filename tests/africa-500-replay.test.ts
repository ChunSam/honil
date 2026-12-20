import { expect, it } from "vitest";
import { batchArgs } from "../scripts/boundaries/batch-args";
it("keeps cross-region island checks separate from frozen ledgers", () => {
  expect(batchArgs(["--batch=2,5", "--island-replay"])).toEqual({
    zone: 5,
    name: "2-europe-replay",
  });
  expect(batchArgs(["--batch=2,6", "--island-replay"])).toEqual({
    zone: 6,
    name: "2-africa-replay",
  });
  expect(() => batchArgs(["--batch=0,1", "--island-replay"])).toThrow();
});
