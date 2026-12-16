import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { SLIDER_MAX_YEAR, SLIDER_MIN_YEAR } from "../src/data/epochs";
import { sheetQuery } from "../src/panel/layout";
import { formatYear } from "../src/timeline/year";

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
  // The name stays in the header after loading, so nothing else may repeat it.
  expect(html.match(/<h1>/g)).toHaveLength(1);
  expect(html.indexOf("<h1>")).toBeLessThan(html.indexOf("</header>"));
});

const page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("the sheet breakpoint is the same in the stylesheet and the script", () => {
  const plain = css.replace(/\s+/g, " ");
  expect(plain).toContain(`@media ${sheetQuery} {`);
});

test("every referenced id exists once", () => {
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
  for (const [, value] of page.matchAll(
    /(?:aria-controls|aria-labelledby|aria-describedby|for)="([^"]+)"/g,
  ))
    for (const id of value.split(" ")) expect(ids).toContain(id);
});

test("the year bar shows the real endpoints", () => {
  expect(page).toContain(`<span>${formatYear(SLIDER_MIN_YEAR)}</span>`);
  expect(page).toContain(`<span>${formatYear(SLIDER_MAX_YEAR)}</span>`);
});
