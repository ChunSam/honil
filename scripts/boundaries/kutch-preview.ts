import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
const dir = "coverage/boundaries/kutch-preview/";
mkdirSync(dir, { recursive: true });
const server = await createServer({
  server: { host: "127.0.0.1", port: 4283, strictPort: true, watch: null },
  base: "/",
});
try {
  await server.listen();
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
    const targets = [
      [1000, 23.79, 68.72, 1],
      [1015, 23.79, 68.72, 1],
      [1018, 23.79, 68.72, 1],
      [1028, 23.79, 68.72, 1],
      [1056, 23.79, 68.72, 1],
      [1110, 23.79, 68.72, 1],
      [1111, 23.79, 68.72, 0],
    ];
    for (const [year, lat, lon, index] of targets)
      for (const preview of index ? [0, 1] : [1]) {
        const path = dir + [year, lat, lon, preview].join("-") + ".png";
        if (existsSync(path)) continue;
        await page.goto(
          "http://127.0.0.1:4283/?year=" +
            year +
            "&camera=" +
            lat +
            "," +
            lon +
            ",0.08" +
            (preview ? "&southPreview" : ""),
        );
        await page.locator('main[data-ready="true"]').waitFor();
        await page.waitForTimeout(900);
        const canvas = page.locator(".scene-container canvas").first();
        const shot = await canvas.screenshot();
        writeFileSync(path, shot);
        await page.goto("about:blank");
        await page.waitForTimeout(1200);
      }
    assert.deepEqual(errors, []);
    process.stdout.write("Kutch comparisons passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
