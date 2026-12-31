// Measure what a year change costs, and where the time goes.
// Usage: node scripts/measure-years.ts BASE_URL YEAR [YEAR ...] [--slow N] [--runs N] [--camera C]
// Serve a build made with `vite build --minify false`, or the names are lost.
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const first = args.findIndex((a) => a.startsWith("--"));
const [base, ...years] = first < 0 ? args : args.slice(0, first);
const options = first < 0 ? [] : args.slice(first);
const option = (name: string, fallback: string) => {
  const i = options.indexOf("--" + name);
  return i < 0 ? fallback : options[i + 1];
};
const slow = Number(option("slow", "1")),
  runs = Number(option("runs", "3")),
  camera = option("camera", "37,127,1.5");
if (!base || !years.length || !(slow >= 1) || !(runs >= 1))
  throw Error(
    "Usage: node scripts/measure-years.ts BASE_URL YEAR [YEAR ...] [--slow N] [--runs N] [--camera LAT,LNG,ALTITUDE]",
  );

// Inclusive time of each named step. Nested steps are counted in both.
const steps = [
  "mergeDisplayYear",
  "setPolities",
  "displayBorders",
  "shoreFit",
  "bank",
  "firstCrossing",
  "applyDisplayCuts",
  "fitRomanIslands",
  "fitPeninsula",
  "fitPockets",
  "keepHeld",
  "fillIslandGroups",
  "applyCoastDetours",
  "exteriorBorders",
  "borderPaths",
  "capGeometry",
  "CapMesh",
  "GeoJsonGeometry",
  "renderBufferDirect",
  "(garbage collector)",
];

type Node = {
  id: number;
  callFrame: { functionName: string };
  children?: number[];
};
type Profile = { nodes: Node[]; samples: number[]; timeDeltas: number[] };
function inclusive({ nodes, samples, timeDeltas }: Profile) {
  const parent = new Map<number, number>();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const n of nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const total = new Map<string, number>(),
    self = new Map<string, number>();
  samples.forEach((id, i) => {
    const ms = timeDeltas[i] / 1000;
    const names = new Set<string>();
    for (let at: number | undefined = id; at; at = parent.get(at))
      names.add(byId.get(at)!.callFrame.functionName.replace(/\$\d+$/, ""));
    for (const n of names) total.set(n, (total.get(n) ?? 0) + ms);
    const own = byId.get(id)!.callFrame.functionName;
    self.set(own, (self.get(own) ?? 0) + ms);
  });
  return { total, self };
}
const median = (list: number[]) =>
  list.slice().sort((a, b) => a - b)[list.length >> 1];

// Elsewhere set CHROME to a Chromium binary. It then draws without a graphics
// card, so compare such numbers only with others from the same machine.
const chrome = process.env.CHROME;
const browser = await chromium.launch({
  executablePath:
    chrome ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: chrome
    ? ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : ["--use-angle=metal", "--enable-gpu"],
});
try {
  for (const year of years) {
    const tasks: number[][] = [],
      waits: number[] = [];
    const totals: Map<string, number>[] = [],
      selfs: Map<string, number>[] = [];
    for (let run = 0; run < runs * 2; run++) {
      const profiled = run % 2 === 1;
      const page = await browser.newPage({
        viewport: { width: 430, height: 932 },
        deviceScaleFactor: 3,
      });
      const cdp = await page.context().newCDPSession(page);
      const before = Number(year) - 1 || -1;
      await page.goto(`${base}?year=${before}&camera=${camera}`);
      await page.locator('main[data-ready="true"]').waitFor();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1500);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
      await page.evaluate(() => {
        const w = window as unknown as { long: [number, number][] };
        w.long = [];
        new PerformanceObserver((list) => {
          for (const e of list.getEntries())
            w.long.push([e.startTime, e.duration]);
        }).observe({ type: "longtask" });
      });
      if (profiled) {
        await cdp.send("Profiler.enable");
        await cdp.send("Profiler.setSamplingInterval", { interval: 500 });
        await cdp.send("Profiler.start");
      }
      const start = await page.evaluate(() => {
        const at = performance.now();
        document.body.dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
        );
        return at;
      });
      await page.waitForTimeout(1200 * Math.max(1, slow / 1.5));
      if (profiled) {
        const { profile } = await cdp.send("Profiler.stop");
        const { total, self } = inclusive(profile as Profile);
        totals.push(total);
        selfs.push(self);
      } else {
        const long = await page.evaluate(
          () => (window as unknown as { long: [number, number][] }).long,
        );
        const shown = await page.evaluate(() =>
          new URL(location.href).searchParams.get("year"),
        );
        if (shown !== year) throw Error(`Year is ${shown}, not ${year}`);
        tasks.push(long.map(([, ms]) => ms));
        waits.push(Math.max(0, ...long.map(([at, ms]) => at + ms - start)));
      }
      await page.close();
    }
    console.log(
      `\n${year}: busy until ${Math.round(median(waits))} ms; tasks ${tasks
        .map((t) => t.map(Math.round).join("+") || "none")
        .join(" | ")}`,
    );
    const pick = (maps: Map<string, number>[], n: string) =>
      median(maps.map((m) => m.get(n) ?? 0));
    for (const n of steps) {
      const ms = pick(totals, n);
      if (ms >= 1) console.log(`  ${n.padEnd(22)}${ms.toFixed(0).padStart(6)}`);
    }
    const names = [...new Set(selfs.flatMap((m) => [...m.keys()]))]
      .filter((n) => !["(idle)", "(program)", "(root)"].includes(n))
      .map((n) => [n, pick(selfs, n)] as const)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14);
    console.log(
      "  self: " + names.map(([n, ms]) => `${n} ${ms.toFixed(0)}`).join(", "),
    );
  }
} finally {
  await browser.close();
}
