import { it, expect } from "vitest";
import { classify } from "../scripts/boundaries/regional-islands";
it("never treats complete fill as confirmation and retains the withdrawal dispute", () => {
  expect(classify(3891, [-49, -47], 10, 10, ["Q7209"])).toBe("H1");
  expect(classify(3891, [-46, -45], 10, 10, ["Q7209"])).toBe("H2");
  expect(classify(1036, [-46, -45], 9, 10, ["Q7209"])).toBe("partial");
  expect(classify(3373, [-46, -45], 10, 10, ["Q7209"])).toBe("full-unverified");
  expect(classify(3373, [-46, -45], 0, 10, [])).toBe("empty");
  expect(() => classify(3373, [-46, -45], 0, 10, ["Q7209"])).toThrow();
});
import { remoteOwner } from "../scripts/boundaries/regional-islands";
it("blocks local and cross-region overlaps even on remote siblings", () => {
  expect(
    remoteOwner([
      [
        [
          [76, 10],
          [77, 11],
          [76, 11],
          [76, 10],
        ],
      ],
    ]),
  ).toBe(2);
  expect(() =>
    remoteOwner([
      [
        [
          [76, 10],
          [107, 17],
          [76, 11],
          [76, 10],
        ],
      ],
    ]),
  ).toThrow();
  expect(() =>
    remoteOwner([
      [
        [
          [106, 17],
          [107, 17],
          [106, 18],
          [106, 17],
        ],
      ],
    ]),
  ).toThrow();
});
it("does not infer control of Sri Lanka from total fill", () => {
  expect(classify(123, [-291, -290], 10, 10, ["Q5724"])).toBe(
    "full-unverified",
  );
  expect(classify(123, [-291, -290], 9, 10, ["Q5724"])).toBe("partial");
});
it("uses direct CE land differences even when ring subdivision biases area subtraction", () => {
  expect(classify(1050, [1, 5], 436.12552, 436.12559, ["Q7209"], 0)).toBe(
    "full-unverified",
  );
  expect(classify(1050, [1, 5], 436.12559, 436.12559, ["Q7209"], 0.00005)).toBe(
    "partial",
  );
  expect(classify(3891, [224, 225], 8, 10, ["Q274488"], 2)).toBe("partial");
});
import { checkRemoteTang } from "../scripts/boundaries/regional-islands";
it("checks the Korean change on Tang's distant South Asian components", () => {
  expect(checkRemoteTang("2-south-asia", 676)).toBe(true);
  expect(checkRemoteTang("2-south-asia", 681)).toBe(true);
  expect(checkRemoteTang("2-south-asia", 682)).toBe(false);
});
it("checks the Korean delta for Central Asian Tang in the two variant states", () => {
  for (const y of [675, 682])
    expect(checkRemoteTang("2-central-north-asia", y)).toBe(false);
  for (const y of [676, 681])
    expect(checkRemoteTang("2-central-north-asia", y)).toBe(true);
  expect(checkRemoteTang("2-west-asia", 676)).toBe(false);
});
import { islandKeys } from "../scripts/boundaries/regional-islands";
it("distinguishes all three polar continents from Greenland", () => {
  expect([...islandKeys([[0], [1], [4], [32], [32], [41]], 10)]).toEqual([
    32, 41,
  ]);
});
