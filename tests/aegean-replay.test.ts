import { it, expect } from "vitest";
import { batchArgs } from "../scripts/boundaries/batch-args";
it("keeps the Aegean audit separate from the Argos replay and original", () => {
  expect(batchArgs(["--batch=3,4", "--aegean-replay"])).toEqual({
    zone: 4,
    name: "3-west-asia-aegean",
  });
  expect(() => batchArgs(["--batch=3,5", "--aegean-replay"])).toThrow();
  expect(() =>
    batchArgs(["--batch=3,4", "--aegean-replay", "--island-replay"]),
  ).toThrow();
});
