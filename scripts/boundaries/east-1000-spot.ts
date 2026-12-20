import { chromium } from "playwright-core";
import { preview } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";
const dir = "coverage/boundaries/east-1000-spot/";
mkdirSync(dir, { recursive: true });
const server = await preview({
  preview: { host: "127.0.0.1", port: 4283, strictPort: true },
  base: "/",
});
try {
  const browser = await chromium.launch({
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1138, height: 955 },
    });
    const errors: Error[] = [];
    page.on("pageerror", (e) => errors.push(e));
    for (const year of [1056, 1066, 1072, 1085, 1094, 1099, 1111, 1126, 1220]) {
      for (const [lat, lon] of year === 1220
        ? [[38.04601, 70.29764]]
        : [
            [29.02238, 95.92357],
            [27.68488, 91.63759],
          ]) {
        await page.goto(
          "http://127.0.0.1:4283/?year=" +
            year +
            "&camera=" +
            lat +
            "," +
            lon +
            ",0.08",
        );
        await page.locator('main[data-ready="true"]').waitFor();
        const canvas = page.locator(".scene-container canvas").first();
        await page.waitForTimeout(1000);
        const path = dir + year + "-" + lon;
        await canvas.screenshot({ path: path + ".png" });
        await page.mouse.move(330, 420);
        await page.mouse.down();
        await page.mouse.move(425, 460, { steps: 10 });
        await page.mouse.up();
        await page.waitForTimeout(700);
        await canvas.screenshot({ path: path + "-turned.png" });
        await page.goto("about:blank");
        await page.waitForTimeout(1200);
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
