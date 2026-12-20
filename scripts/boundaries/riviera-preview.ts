import pockets from "../../data-src/coastal-pockets.json" with { type: "json" };
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
const dir = "coverage/boundaries/riviera-preview/";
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

    const targets = pockets.rules
      .filter((r) => r.id === "riviera-1482")
      .flatMap((r) =>
        [r.start, r.end].flatMap((y) =>
          r.owner === "Q70972"
            ? [[y, 43.31, 6.0, 1]]
            : [
                [y, 40.7, 16.95, 1],
                [y, 38.63, 16.4, 1],
              ],
        ),
      );
    targets.push(
      [1450, 40.7, 16.95, 1],
      [1481, 43.31, 6.0, 1],
      [1500, 43.31, 6.0, 1],
    );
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
            (preview ? "&pocketPreview" : ""),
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
    process.stdout.write("European mainland comparisons passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
