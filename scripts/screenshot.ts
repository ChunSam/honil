import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { parseCamera } from "../src/globe/camera.ts";
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../src/data/epochs.ts";

const [base, camera, ...years] = process.argv.slice(2);
if (
  !base ||
  !camera ||
  !parseCamera(camera) ||
  !years.length ||
  years.some(
    (y) =>
      !/^-?[1-9]\d*$/.test(y) ||
      Number(y) < SLIDER_MIN_YEAR ||
      Number(y) > SLIDER_MAX_YEAR,
  )
) {
  throw new Error(
    "Usage: npm run screenshot -- BASE_URL LAT,LNG,ALTITUDE YEAR [YEAR ...]",
  );
}
const url = new URL(base);
url.searchParams.set("camera", camera);
const dir = "docs/east-asia-audit";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 760, height: 840 } });
  page.on("pageerror", console.error);
  for (const year of years) {
    url.searchParams.set("year", year);
    await page.goto(url.href);
    await page.locator('main[data-ready="true"]').waitFor();
    // Allow globe.gl to build the new meshes and paint a frame.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    });
    const path = `${dir}/${year}.png`;
    const png = await page.screenshot({ path });
    console.log(path, png.length);
  }
} finally {
  await browser.close();
}
