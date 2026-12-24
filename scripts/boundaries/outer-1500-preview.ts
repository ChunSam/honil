import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
import rules from "../../data-src/outer-1500-islands.json" with { type: "json" };
const dir = "coverage/boundaries/outer-1500-preview/";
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
    const locations = [
      [0, 32.16, 130.15, 346],
      [0, 34.24, 133, 348],
      [0, 34.46, 127.17, 349],
      [0, 28.12, 121.23, 677],
      [0, 24.79, 125.33, 1047],
      [0, 25.5, 119.78, 1048],
      [0, 24.34, 123.82, 1044],
      [0, 28.34, 129.45, 3745],
      [0, 28.122, 129.242, 3379],
    ];
    const targets = rules.rules.map((r) => {
      const [, lat, lon] = locations.find((t) => t[3] === r.index)!;
      return [r.start, lat, lon, r.index];
    });
    targets.push([1608, 28.122, 129.242, 3379], [1609, 28.122, 129.242, 0]);
    for (const [year, lat, lon, index] of targets)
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

          process.stdout.write(year + " " + index + "\n");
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
