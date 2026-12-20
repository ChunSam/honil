import { it, expect } from "vitest";
import {
  beforeMalta,
  markEasternIslands,
  easternNotes,
} from "../src/data/roman-islands";
import type { PolityFeature } from "../src/data/loader";
it("limits the Malta preview to matching rows and retains other island marks", () => {
  for (const [year, id, row, apply] of [
    [-218, "Q2429397", 689, false],
    [-216, "Q17167", 689, true],
    [-31, "Q2277", 1033, true],
    [-27, "Q2277", 1044, true],
    [-27, "Q17167", 1044, false],
    [1, "Q2277", 1044, false],
  ] as const) {
    const f = {
      properties: { id, row, source: "cliopatria" },
    } as PolityFeature;
    const a = markEasternIslands([f], year, true);
    const b = beforeMalta(a);
    expect(easternNotes(a[0].properties).some((r) => r.index === 880)).toBe(
      apply,
    );
    expect(easternNotes(b[0].properties)).toEqual(
      easternNotes(a[0].properties).filter(
        (r) => r.index !== 880 && r.index !== 3281,
      ),
    );
    expect(easternNotes(f.properties)).toEqual([]);
  }
});
