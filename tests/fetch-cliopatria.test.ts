import { describe, expect, it } from "vitest";
import { shouldSkip, verifySha256 } from "../scripts/fetch-source";

const source = {
  commit: "04b4e06bb4cce4f4834a057efbd23d4453619256",
  sha256: "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003",
};

describe("shouldSkip", () => {
  it("requires the extracted file and matching source unless forced", () => {
    expect(shouldSkip(source, true, source, false)).toBe(true);
    expect(shouldSkip(source, false, source, false)).toBe(false);
    expect(shouldSkip(source, true, source, true)).toBe(false);
  });

  it.each([
    null,
    {},
    { ...source, commit: "old" },
    { ...source, sha256: "wrong" },
  ])("refetches for missing or stale metadata %j", (metadata) => {
    expect(shouldSkip(source, true, metadata, false)).toBe(false);
  });
});

describe("verifySha256", () => {
  it("accepts the pinned ZIP", () => {
    expect(() => verifySha256(source.sha256, source.sha256)).not.toThrow();
  });

  it("reports both hashes on mismatch", () => {
    expect(() => verifySha256(source.sha256, "wrong")).toThrow(
      `SHA-256 mismatch: expected ${source.sha256}, got wrong`,
    );
  });
});
