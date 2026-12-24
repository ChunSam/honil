import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
import rules from "../../data-src/later-asian-islands.json" with { type: "json" };
const dir = "coverage/boundaries/east-1000-final/";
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
      [1395, 30, 122.15, 1050],
      [1449, 30, 122.15, 1050],
      [1000, 37.71, 126.455, 1067],
      [1000, 34.87, 128.62, 3386],
      [1000, 34.82, 127.95, 1065],
      [1000, 34.465, 126.24, 1061],
      [1000, 33.37, 126.55, 3747],
      [1000, 30, 122.15, 1050],
      [1000, 22.26, 113.95, 1371],
      [1000, 23.72, 117.42, 1438],
      [1000, 33.8, 133.5, 6732],
      [1000, 32.75, 130.9, 15],
      [1000, 34.4, 134.82, 1062],
      [1000, 33.92, 132.24, 1059],
      [1000, 38.05, 138.4, 3748],
      [1000, 34.5, 129.34, 1063],
      [1000, 34.2, 129.27, 1060],
      [1000, 33.79, 129.72, 1058],
      [1000, 36.23, 133.3, 1066],
      [1000, 34.49, 134.3, 1316],
      [1000, 30.34, 130.5, 1051],
      [1000, 30.6, 130.99, 1052],
      [1000, 32.45, 130.39, 1053],
      [1000, 32.4, 130.1, 1054],
      [1000, 33.31, 129.48, 1057],
      [1010, 34.87, 128.62, 3386],
      [1188, 34.49, 134.3, 1316],
      [1392, 37.71, 126.455, 1067],
      [1449, 34.82, 127.95, 1065],
      [1499, 34.2, 129.27, 1060],
      [1499, 23.72, 117.42, 1438],
      [1455, 33.37, 126.55, 3747],
      [1409, 34.465, 126.24, 1061],
      [999, 37.71, 126.455, 0],
      [1009, 37.71, 125.755, 0],
      [1009, 37.71, 127.155, 0],
      [1260, 34.87, 128.62, 0],
      [1500, 23.72, 117.42, 0],
      [1100, 33.37, 126.55, 0],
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
            (preview ? "&easternPreview" : ""),
        );
        await page.locator('main[data-ready="true"]').waitFor();
        await page.waitForTimeout(900);
        const canvas = page.locator(".scene-container canvas").first();
        const shot = await canvas.screenshot();
        if (index && preview) {
          const box = await canvas.boundingBox();
          assert(box);
          await canvas.click({
            position: { x: box.width / 2, y: box.height / 2 },
          });
          const r = rules.rules.find(
            (t) => t.index === index && t.start <= year && year <= t.end,
          );
          assert(r);

          await page
            .locator('.polity a[href="' + r.source + '"]')
            .first()
            .waitFor({ timeout: 5000 });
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
