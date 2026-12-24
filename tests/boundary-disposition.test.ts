import { it, expect } from "vitest";
import { assess, checkQueue } from "../scripts/boundaries/disposition";
const edge = [
  "Q7209",
  [876],
  -126,
  -111,
  [
    [120, 30],
    [121, 30],
  ],
  ["Q7209", "Q1936158"],
];
it("retains both parties, dates and exact positions without granting precision", () => {
  const d = assess(edge, "common-frontier", "zhejiang");
  expect(d.key).toEqual(edge);
  expect(d.neighbours).toContain("Q1936158");
  expect(d.credit).toBe(0);
  expect(d.issue).toMatch(/neighbour/);
});
it("rejects an unknown polity, an undocumented sector and out-of-period sources", () => {
  for (const k of [
    ["missing", ...edge.slice(1)],
    ["Q7209", [876], -300, -222, ...edge.slice(4)],
  ])
    expect(() => assess(k, "coast-cut", "fujian")).toThrow();
  expect(() => assess(edge, "coast-cut", "moon")).toThrow();
});
it("never silently drops a repeat or a distinct investigation", () => {
  const a = [1, 1, 2];
  checkQueue(a, 3, 2);
  expect(() => checkQueue(a.slice(1), 3, 2)).toThrow();
  expect(() => checkQueue([1, 1, 1], 3, 2)).toThrow();
});
it("keeps the transition between Nanyue and Han separate from the approved island", () => {
  expect(
    assess(
      ["Q827040", [869], -111, -111, ...edge.slice(4, 5), ["Q827040"]],
      "coast-cut",
      "pearl",
    ).time,
  ).toMatch(/transition/);
});
it("flags the opposed Qi and Qin chronologies without changing historical dates", () => {
  for (const [id, row] of [
    ["Q837855", 677],
    ["Q34756", 679],
  ]) {
    const d = assess(
      [id, [row], -222, -219, edge[4], [id]],
      "coast-cut",
      "shandong",
    );
    expect(d.time).toMatch(/221 BCE/);
    expect(d.refs).toContain("unification");
  }
});
