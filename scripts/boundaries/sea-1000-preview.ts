import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
import rules from "../../data-src/maritime-islands.json" with { type: "json" };
const dir = "coverage/boundaries/sea-1000-final/";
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
      [1000, -8.42, 114.68, 6797],
      [1046, -8.42, 114.68, 6797],
      [1285, -8.42, 114.68, 6797],
      [1344, -8.42, 114.68, 6797],
      [1000, 19.06, 109.65, 3891],
      [1279, 19.06, 109.65, 3891],
      [1294, 19.06, 109.65, 3891],
      [1375, 19.06, 109.65, 3891],
      [1392, 19.06, 109.65, 3891],
      [1409, 19.06, 109.65, 3891],
      [1449, 19.06, 109.65, 3891],
      [1455, 19.06, 109.65, 3891],
      [1499, 19.06, 109.65, 3891],
      [1028, -8.42, 114.68, 0],
      [1236, -8.42, 114.68, 0],
      [1500, 19.06, 109.65, 0],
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
            position: {
              x: box.width / 2 + (index === 6797 ? 85 : 0),
              y: box.height / 2,
            },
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
    process.stdout.write("Southeast Asian comparisons and selection passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
