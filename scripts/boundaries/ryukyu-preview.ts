import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
import rules from "../../data-src/ryukyu-islands.json" with { type: "json" };
const dir = "coverage/boundaries/ryukyu-panel/";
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
      [1521, 24.79, 125.33],
      [1521, 26.35, 127.81],
      [1526, 24.34, 123.82],
      [1571, 26.35, 127.81],
      [1600, 28.34, 129.45],
      [1602, 26.35, 127.81],
      [1608, 24.79, 125.33],
      [1526, 14.58, 121.04],
      [1520, 26.35, 127.81],
      [1572, 26.35, 127.81],
      [1609, 26.35, 127.81],
    ];
    for (const [year, lat, lon] of targets)
      for (const preview of [0, 1]) {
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
            (preview ? "&ryukyuPreview" : ""),
        );
        await page.locator('main[data-ready="true"]').waitFor();
        await page.waitForTimeout(900);
        const canvas = page.locator(".scene-container canvas").first();
        const shot = await canvas.screenshot();
        const r = rules.rules.find((r) => r.start <= year && year <= r.end);
        if (preview && r) {
          const box = await canvas.boundingBox();
          assert(box);
          await canvas.click({
            position: { x: box.width / 2, y: box.height / 2 },
          });
          await page.locator(".polity").first().waitFor({ timeout: 5000 });
          const label = await page.locator(".polity").first().innerText();
          process.stdout.write(year + " " + label.slice(0, 60) + "\n");
          if (lat > 20) {
            assert(
              label.includes("류큐국") &&
                label.includes("지도 자료 범위") &&
                label.includes("Ryukyu Kingdom"),
            );
            await page
              .locator('.polity a[href="' + r.source + '"]')
              .first()
              .waitFor({ timeout: 5000 });
          } else assert(!label.includes("류큐국"));
        }
        writeFileSync(path, shot);
        await page.goto("about:blank");
        await page.waitForTimeout(1200);
      }
    assert.deepEqual(errors, []);
    process.stdout.write("East Asian comparisons and selection passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
