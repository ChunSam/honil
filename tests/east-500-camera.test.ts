import rows from "./fixtures/east-500-rows.json";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { medievalContacts } from "../scripts/boundaries/east-500-camera";
it("covers every approved interval and all 216 restored junction occurrences", () => {
  const csv = readFileSync(
    "docs/review/boundaries/east-500-applications.csv",
    "utf8",
  )
    .trim()
    .split("\n")
    .slice(1);
  let n = 0;
  for (let v = 188; v <= 292; v++) {
    const pts = medievalContacts(
      v,
      (rows as Record<number, number[]>)[v] ?? [],
    );
    expect(pts.filter(([, x]) => x > 100)).toHaveLength(
      csv.filter((s) => s.startsWith(v + ",")).length,
    );
    n += pts.length;
  }
  expect(n).toBe(1393 + 216);
  expect(medievalContacts(187)).toEqual([]);
  expect(medievalContacts(293)).toEqual([]);
});
