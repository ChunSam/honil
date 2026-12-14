import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("the Korean landing page loads the app entry point", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

  expect(html).toContain('<html lang="ko">');
  expect(html).toContain("<title>혼일 — 한눈에 보는 세계사 지구본</title>");
  expect(html).toContain('<script type="module" src="./src/main.ts">');
});

test("the initial HTML includes a visible loading status and title", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  expect(html).toContain("<h1>혼일</h1>");
  expect(html).toContain('<p role="status">지구본을 불러오는 중…</p>');
});
