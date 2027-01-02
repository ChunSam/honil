# Year-change speed (Task 9-5)

Measured 2026-12-27 at 9b1f28e on an Apple M1 Pro: headless Chrome with the Metal backend,
430×932 at 3x, camera `37,127,1.5`, production data, unminified build. Not measured on an
iPhone; the report that started this came from an iPhone 15 Pro Max ("slightly slow").

"Busy" is the time from the key press to the end of the last task over 50 ms. Zero means that no
task reached 50 ms. Epoch files were already loaded, so network time is not included.

## Where it is slow

One in five period changes, 101 in all. Each was stepped forward, back and forward again.

| Years     | Changes | First visit, median / max | Stepping back, median / max | Over 200 ms on first visit |
| --------- | ------- | ------------------------- | --------------------------- | -------------------------- |
| BCE       | 21      | 0 / 62 ms                 | 0 / 0 ms                    | 0                          |
| 1–999     | 32      | 70 / 100 ms               | 69 / 104 ms                 | 0                          |
| 1000–1499 | 13      | 103 / 192 ms              | 94 / 135 ms                 | 0                          |
| 1500–1799 | 15      | 333 / 431 ms              | 239 / 303 ms                | 15                         |
| 1800–1913 | 10      | 377 / 462 ms              | 272 / 302 ms                | 10                         |
| 1914–1945 | 5       | 459 / 581 ms              | 353 / 624 ms                | 5                          |
| 1946–2024 | 5       | 404 / 493 ms              | 349 / 364 ms                | 5                          |

The 200 ms goal holds before 1500 and fails everywhere after it. 1500 is where the general coast
fit starts (`FIT_PERIODS`).

## Where the time goes

Medians of three profiled runs, in ms. Indented steps are part of the step above.

| Step                    | 674 | 1700 | 1800 | 1914 | 1942 | 1946 |
| ----------------------- | --- | ---- | ---- | ---- | ---- | ---- |
| `setPolities`           | 42  | 246  | 213  | 326  | 391  | 369  |
| – `shoreFit`            | 36  | 229  | –    | 291  | 356  | 339  |
| – – `bank`              | –   | 71   | 85   | 108  | 122  | 124  |
| – – `applyCoastDetours` | –   | 21   | 52   | 82   | 115  | 109  |
| `CapMesh`               | 22  | 50   | 81   | 82   | 73   | 107  |
| `mergeDisplayYear`      | –   | –    | –    | 30   | 52   | 41   |

A dash means under 1 ms or not reported by the profiler (1800 lost the `shoreFit` name).

- Fitting outlines to the coast (`shoreFit`) is most of the first task. Building the meshes
  (`CapMesh`) is most of the second.
- Meshes are kept for unchanged outlines, but the fit is not kept. Going back to a year just seen
  runs all of it again.

## Stored outlines (Task 9-6)

> Since task 9-12 every year is stored, not only 1500–2024, and the shared shores are split into six
> eras. The build takes about 8 minutes and the sizes differ ([record](review/coasts.md#cost)). The
> text below describes the state after task 9-6.

From 1500 on the app loads outlines that were fitted offline, and no longer fits them itself.
Earlier years are quick enough and keep the old path. Every theory choice ends by 734, so each
display state after 1500 has one result.

- `scripts/build-fitted.ts` (part of `build:data`, 70 s) stores all 181 display states as the
  difference from the outlines before the fit. New shores repeat between periods, so they are kept
  once in a shared file. `src/data/fitted.ts` describes the format.
- `npm run build` stops when the stored outlines belong to older recipes or code.
- While a recipe outside `data-src/overlay/` is unreviewed, nothing is stored and the browser fits
  the outlines, because drafts must not reach production.
- The app compares a signature of the outlines before the fit. If it differs, or a file is
  missing, the browser fits the period as before.
- Development always fits in the browser, so an edited recipe shows at once.

Busy time on a first visit, median of three runs, same machine and method as above:

| Year | Fitted in the browser | Stored |
| ---- | --------------------- | ------ |
| 1700 | 342 ms                | 95 ms  |
| 1800 | 351 ms                | 136 ms |
| 1914 | 497 ms                | 199 ms |
| 1936 | 616 ms                | 285 ms |
| 1942 | 572 ms                | 213 ms |
| 1946 | 574 ms                | 233 ms |
| 2024 | 331 ms                | 0 ms   |

- **Size:** the shared shores are 966 KB compressed and a period adds 17 KB (median, 43 KB at
  most), 3.3 MB for everything. They replace the coast detours and island groups, so a first load
  after 1500 transferred 200–250 KB less.
- **Same map:** the coordinates that the browser draws were compared between the old and the new
  build in all 181 states: 21,725 outlines and the shared border lines match within 5e-7 degrees
  (6 cm). A comparison of 46 pictures had first shown that 1816–1819 lost some Dalmatian islands,
  because a change within a period was missed. `tests/fitted-years.test.ts` now covers that.
- **Memory:** 120–126 MB over 240 year changes, without growth.
- **Still over 200 ms:** 1936, 1942 and 1946. What is left there is the mesh work (`CapMesh`, up to
  129 ms) and `mergeDisplayYear` (up to 55 ms). Not measured on an iPhone. Task 9-11 below takes
  this up.

## Less work for the same map (Task 9-11)

Measured 2026-12-31 on a 4-core cloud machine without a graphics card, 430×932 at 3x, median of two
profiled runs, before (903993d) and after, with the full overlay data. The machine is slower than
the M1 Pro above, so only the two sides can be compared with each other. Time in ms:

| Step               | 1936      | 1942      | 1946      |
| ------------------ | --------- | --------- | --------- |
| `mergeDisplayYear` | 194 → 94  | 215 → 98  | 162 → 81  |
| `setPolities`      | 82 → 38   | 91 → 40   | 68 → 44   |
| `capGeometry`      | 69 → 56   | 37 → 35   | 51 → 46   |
| `CapMesh`          | 276 → 148 | 139 → 82  | 198 → 121 |
| Sum                | 621 → 336 | 482 → 255 | 479 → 292 |

- **Goal:** "busy" on this machine is mostly software drawing (1.1–1.6 s before and after), so it
  says nothing about the 200 ms goal. The M1 Pro results below do.
- **Boxed points.** `sameCoordinates` read points and lists of points with the same code. V8 then
  turned points into lists of boxed numbers, and all later work on them took up to twice as long.
  Each loop now reads one kind of list. Keep it so: a generic recursive comparison brings it back.
- **`mergeDisplayYear`** swept whole coasts to find which old piece a grown piece came from. One inner
  point answers that (`src/data/inner-point.ts`), and the last join of each rule is kept for the next
  year. Overlays are now clipped only against the parts near them. The unions themselves remain.
- **`CapMesh`** no longer computes normals, which unlit caps never use, nor the great-circle extent
  or the sines of short edges. Triangulation (Delaunator) and the inside tests remain, and only
  for outlines that changed.
- **Same map:** at the start of all 530 display states, the merged rows, the cap outlines and the
  vertices, faces and texture positions of 180,014 meshes were identical before and after. Before
  1500 this covers the outlines before the coast fit. Six browser views of 1936, 1942 and 1946
  (Europe and East Asia) had no differing pixel. No theory choice was compared this way.

### On the M1 Pro

Measured 2027-01-01 on the Apple M1 Pro with the method at the top (Chrome 159, Metal, on mains
power), with full data rebuilt for each commit. Before is 903993d, after is 5e1026b, which also
contains #68 and #70. Two rounds of five runs each, before and after in turn. "Busy" time on a first
visit, median of each round:

| Year | Before       | After        | 200 ms goal        |
| ---- | ------------ | ------------ | ------------------ |
| 1936 | 334 / 335 ms | 214 / 219 ms | missed by 14–19 ms |
| 1942 | 262 / 263 ms | 154 / 155 ms | met                |
| 1946 | 277 / 278 ms | 186 / 188 ms | met                |

- **Before Task 9-12.** That task changed the stored outlines of every year. The times have not been
  measured again since.
- **1936 missed the goal.** Its two long tasks take about 70 and 138 ms. `CapMesh` is the
  largest step (88 ms, before 130), then `mergeDisplayYear` (50 ms, before 95).
- The before times are higher than in the Task 9-6 table (285, 213 and 233 ms). The cause was not
  looked into, so compare only within this table.
- Other years after, median of three runs: 1700 98 ms, 1800 119 ms, 1914 139 ms, 2024 0 ms. No other
  year was measured, and nothing was measured on an iPhone.

## Repeat

```sh
npx vite build --minify false --outDir /tmp/honil-speed
npx vite preview --outDir /tmp/honil-speed --port 4199
node scripts/measure-years.ts http://localhost:4199/ 674 1700 1942
# Not on a Mac: CHROME=/path/to/chromium node scripts/measure-years.ts ...
```
