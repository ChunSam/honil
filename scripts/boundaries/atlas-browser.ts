import { chromium } from "playwright-core";
import { setTimeout as pause } from "node:timers/promises";

// One isolated local test tab. A stopped capture keeps its completed files.
export async function captureAtlas(origin: string, remaining: Set<string>) {
  const browser = await chromium.launch({
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 760, height: 840 },
    });
    let failure: Error | undefined;
    page.on("pageerror", (e) => {
      failure = e;
    });
    await page.goto(origin + "/#resume");
    let last = remaining.size;
    let changed = Date.now();
    while (remaining.size) {
      await pause(5000);
      if (failure) throw failure;
      const status = await page.locator("output").innerText({ timeout: 15000 });
      if (/Error|실패/.test(status)) throw Error(status);
      if (last !== remaining.size) {
        last = remaining.size;
        changed = Date.now();
      } else if (Date.now() - changed > 90000)
        throw Error("Capture stalled: " + status);
    }
    await page.getByText(/^완료 /).waitFor();
    await page.locator("main canvas").waitFor({ state: "detached" });
    if (failure) throw failure;
  } finally {
    await browser.close();
  }
}
