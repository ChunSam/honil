import recipes from "../../data-src/european-contacts.json" with { type: "json" };
import pairs from "../../docs/review/boundaries/europe-1000-scan.json" with { type: "json" };
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import process from "node:process";
const dir = "coverage/boundaries/europe-1000-preview/";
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
    const targets = recipes.rules.flatMap((r) => {
      const largest = pairs
        .filter((p) => p[1] === r.start)
        .sort((a, b) => Number(b[7]) - Number(a[7]))[0];
      const [w, s, e, n] = largest[8] as number[];
      return [r.start, r.end].map((y) => [y, (s + n) / 2, (w + e) / 2, 1]);
    });
    targets.push(
      [1014, 40, 9, 1],
      [1018, 40, 9, 1],
      [1293, 47, 8, 1],
      [1431, 49.5, 7.8, 1],
      [1481, 44, 5, 1],
      [1500, 44, 5, 1],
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
    process.stdout.write("European comparisons passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
