import { expect, it } from "vitest";
import { sameMeasurement } from "../scripts/boundaries/coast-replay";
const result = {
  ids: ["Q12544"],
  open: false,
  screen: { water: 0, dry: 3.33 },
  filled: 0.712832574692966,
  duplicate: 0,
};
it("accepts numerical drift only for matching measurements", () => {
  expect(
    sameMeasurement(result, { ...result, filled: 0.7128325746930404 }),
  ).toBe(true);
  for (const change of [
    { ids: ["Q12560"] },
    { open: true },
    { filled: 0.713 },
    { screen: { water: 0.1, dry: 3.33 } },
    { duplicate: NaN },
    { missing: 0 },
    { ids: [] },
  ])
    expect(sameMeasurement(result, { ...result, ...change })).toBe(false);
});
