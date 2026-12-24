import { it, expect } from "vitest";
import { restMs } from "../scripts/boundaries/budget";
it("budgets one worker at half a core after a burst and credits existing idle time", () => {
  expect(restMs(40, 40)).toBe(40);
  expect(restMs(40, 60)).toBe(20);
  expect(restMs(40, 100)).toBe(0);
});

it("paces direct audit runs by default and honors an explicit quiet request", async () => {
  const { shouldPace } = await import("../scripts/boundaries/budget");
  expect(shouldPace([])).toBe(true);
  expect(shouldPace(["--full-speed"])).toBe(false);
  expect(shouldPace(["--full-speed", "--quiet-audit"])).toBe(true);
});
