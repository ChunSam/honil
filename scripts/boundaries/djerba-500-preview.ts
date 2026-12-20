import { chromium } from "playwright-core";
import { createServer } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";
import process from "node:process";
import rules from "../../data-src/byzantine-djerba-islands.json" with { type: "json" };
const dir = "coverage/boundaries/2-africa/djerba/";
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
    for (const [year, lon, preview] of [
      [592, 10.88, 1],
      [602, 10.88, 0],
      [602, 10.88, 1],
      [644, 10.18, 1],
      [644, 11.58, 1],
      [647, 10.88, 1],
    ]) {
      await page.goto(
        "http://127.0.0.1:4283/?year=" +
          year +
          "&camera=33.8," +
          lon +
          ",0.08" +
          (preview ? "&easternPreview" : ""),
      );
      await page.locator('main[data-ready="true"]').waitFor();
      await page.waitForTimeout(900);
      const canvas = page.locator(".scene-container canvas").first();
      await canvas.screenshot({
        path: dir + [year, lon, preview].join("-") + ".png",
      });
      if (year === 602 && preview) {
        const box = await canvas.boundingBox();
        assert(box);
        await canvas.click({
          position: { x: box.width / 2, y: box.height / 2 },
        });
        for (const r of rules.rules)
          await page
            .locator('.polity a[href="' + r.source + '"]')
            .first()
            .waitFor({ timeout: 5000 });
      }
    }
    assert.deepEqual(errors, []);
    process.stdout.write("Six views and Djerba selection passed\n");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
