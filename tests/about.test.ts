import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { viewHref } from "../src/view-href";

const html = readFileSync(new URL("../about.html", import.meta.url), "utf8");
const copy = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
const repo = "https://github.com/ChunSam/honil";
const pin = "04b4e06bb4cce4f4834a057efbd23d4453619256";

test("About round trip preserves only globe state under the deployment path", () => {
  const globe = new URL(
    "https://example.org/honil/?year=-100&camera=37,127,2&theory=a,b&extra=x",
  );
  const about = new URL(viewHref("./about.html", globe.searchParams), globe);
  expect(about.pathname).toBe("/honil/about.html");
  expect(about.searchParams.has("extra")).toBe(false);
  about.searchParams.set("redirect", "https://example.org/elsewhere");
  const back = new URL(viewHref("./", about.searchParams), about);
  expect(back.pathname).toBe("/honil/");
  expect(Object.fromEntries(back.searchParams)).toEqual({
    year: "-100",
    camera: "37,127,2",
    theory: "a,b",
  });
  expect(viewHref("./", new URLSearchParams("extra=x"))).toBe("./");
  expect(html).toContain('<a class="back" href="./">');
});

test("About credits each source and retains the change notice", () => {
  for (const url of [
    `https://github.com/Seshat-Global-History-Databank/cliopatria/commit/${pin}`,
    `https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/${pin}/README.md`,
    "https://zenodo.org/records/24518977",
    "https://doi.org/10.1038/s41597-025-04516-9",
    "https://www.naturalearthdata.com/about/terms-of-use/",
    "https://www.wikidata.org/wiki/Wikidata:Licensing",
    repo,
    `${repo}/blob/main/LICENSE`,
    `${repo}/issues/new`,
    "https://encykorea.aks.ac.kr/Article/E0063914",
    "https://www.fnmk.org/page/data/file/news_magazine_en/168483581_idHpVM1Y_1b0bcb88887e5a9fbe6963916d4b8fd902308f11.pdf#page=13",
  ])
    expect(html).toContain(`href="${url}"`);

  expect(
    html.split('href="https://creativecommons.org/licenses/by/4.0/"').length -
      1,
  ).toBeGreaterThanOrEqual(2);
  expect(copy).toContain(
    "세계 역사 경계 자료는 Ed Chalstrey와 James Bennett의 Cliopatria v0.2.2(Seshat Global History Databank, CC BY 4.0)를 사용했습니다. 혼일은 원본 경계의 굴곡을 유지하고 시기별로 나누어 TopoJSON으로 변환했습니다. 자료 인용 정보 · 연구 논문",
  );
  expect(copy).toContain(
    "자연 지형은 Natural Earth(퍼블릭 도메인), 한국어 명칭과 장소 좌표는 Wikidata(CC0)를 사용했습니다.",
  );
  expect(copy).toContain(`혼일 (Honil), CC BY 4.0, ${repo}`);
  expect(copy).toContain("MIT 라이선스");
  expect(copy).toContain("서지 정보와 링크만 제공합니다");
});
