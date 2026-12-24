import { chromium } from "playwright-core";
import { preview } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const root = "coverage/boundaries/",
  dir = root + "argos-production/";
mkdirSync(dir, { recursive: true });
const server = await preview({
  preview: { host: "127.0.0.1", port: 4283, strictPort: true },
  base: "/",
});
try {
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
    for (const year of [1401, 1402, 1406, 1407, 1408, 1409, 1414, 1415]) {
      const stem = year + "-37.61-22.64";
      await page.goto(
        "http://127.0.0.1:4283/?year=" + year + "&camera=37.61,22.64,0.08",
      );
      await page.locator('main[data-ready="true"]').waitFor();
      const canvas = page.locator(".scene-container canvas").first();
      await page.waitForTimeout(900);
      const shot = await canvas.screenshot();
      writeFileSync(dir + stem + ".png", shot);
      const match = [0, 1].map((n) =>
        shot.equals(
          readFileSync(root + "west-1000-preview/" + stem + "-" + n + ".png"),
        ),
      );
      const box = await canvas.boundingBox();
      assert(box);
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 95, y - 40, { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(900);
      const rotated = await canvas.screenshot();
      assert(!shot.equals(rotated));
      writeFileSync(dir + stem + "-rotated.png", rotated);
      console.log(year, match);
      await page.goto("about:blank");
      await page.waitForTimeout(1200);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
