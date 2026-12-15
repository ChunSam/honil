import { mkdir } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { parseCamera } from "../src/globe/camera.ts";
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../src/data/epochs.ts";

// Negative years look like options, so split the options off by hand.
const args = process.argv.slice(2);
const first = args.findIndex((a) => a.startsWith("--"));
const [base, camera, ...years] = first < 0 ? args : args.slice(0, first);
const { values } = parseArgs({
  args: first < 0 ? [] : args.slice(first),
  options: {
    "out-dir": { type: "string", default: "docs/east-asia-audit" },
    click: { type: "string" },
  },
});
const click = values.click?.split(",").map(Number);
if (
  !base ||
  !camera ||
  !parseCamera(camera) ||
  !years.length ||
  (click && (click.length !== 2 || !click.every(Number.isFinite))) ||
  years.some(
    (y) =>
      !/^-?[1-9]\d*$/.test(y) ||
      Number(y) < SLIDER_MIN_YEAR ||
      Number(y) > SLIDER_MAX_YEAR,
  )
) {
  throw new Error(
    "Usage: npm run screenshot -- BASE_URL LAT,LNG,ALTITUDE YEAR [YEAR ...] [--out-dir DIR] [--click X,Y]",
  );
}
const url = new URL(base);
url.searchParams.set("camera", camera);
const dir = values["out-dir"];
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 760, height: 840 } });
  page.on("pageerror", (error) => {
    console.error(error);
    process.exitCode = 1;
  });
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
    if (click) {
      await page.mouse.click(click[0], click[1]);
      const panel = page.locator(".polity");
      // Clicking the sea opens nothing, which is a valid result.
      await panel.waitFor({ timeout: 2000 }).catch(() => {});
      console.log(
        year,
        (await panel.isVisible()) ? await panel.innerText() : "no selection",
      );
    }
    const path = `${dir}/${year}.png`;
    const png = await page.screenshot({ path });
    console.log(path, png.length);
  }
} finally {
  await browser.close();
}
