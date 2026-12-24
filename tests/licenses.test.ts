import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const plain = (s: string) => s.replace(/\s+/g, "");
it("shows the documented change notice on the About page", () => {
  const notes = readFileSync("docs/licenses.md", "utf8");
  const quoted = notes
    .split("\n")
    .filter((line) => /^>/.test(line))
    .join(" ");
  const start = quoted.indexOf("세계 역사 경계 자료는");
  const wanted = quoted
    .slice(start)
    .replace(/\[([^\]]+)\](\[[a-z]+\]|\([^)]+\))/g, "$1")
    .replace(/> /g, "");
  const page = readFileSync("about.html", "utf8")
    .split("자료 출처와 사용 조건</h2>")[1]
    .replace(/<[^>]+>/g, "");
  expect(start).toBeGreaterThan(0);
  expect(plain(page).startsWith(plain(wanted))).toBe(true);
});
