import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
import rules from "../../data-src/insular-japan-islands.json" with { type: "json" };
const dir = "coverage/boundaries/insular-check/";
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
      [1000, 37, 140.87, 16],
      [1094, 34.75, 136.86, 16],
      [1188, 37, 140.87, 16],
      [1192, 35.32, 139.99, 16],
      [1333, 35.32, 139.99, 16],
      [1344, 35.32, 139.99, 16],
      [1385, 32.69, 128.76, 1055],
      [1429, 26.45, 127.84, 3744],
      [1468, 32.69, 128.76, 1055],
      [1468, 35.32, 139.99, 16],
      [1499, 37, 140.87, 16],
      [1499, 26.45, 127.84, 3744],
      [1000, 39, 140.2, 0],
      [1094, 39, 140.2, 0],
      [1500, 37, 140.87, 0],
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
