import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
const dir = "coverage/boundaries/south-1000-preview/";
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
      [1000, 25.16231, 78.90059, 1],
      [1201, 25.16231, 78.90059, 1],
      [1210, 25.16231, 78.90059, 1],
      [1226, 25.16231, 78.90059, 1],
      [1000, 24.52219, 83.35215, 1],
      [1084, 24.52219, 83.35215, 1],
      [1000, 25.91295, 72.23184, 1],
      [1055, 25.91295, 72.23184, 1],
      [1000, 22.79124, 78.64949, 1],
      [1187, 22.79124, 78.64949, 1],
      [1072, 22.21555, 86.30458, 1],
      [1151, 22.21555, 86.30458, 1],
      [1111, 22.23622, 85.31443, 1],
      [1146, 22.23622, 85.31443, 1],
      [1202, 37.38251, 70.42891, 1],
      [1205, 37.38251, 70.42891, 1],
      [1206, 37.38251, 70.42891, 1],
      [1215, 37.38251, 70.42891, 1],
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
    process.stdout.write("Inland comparisons passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
