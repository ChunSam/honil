// Fit the outlines of whole periods offline, for src/data/fitted.ts.
// Usage: node scripts/build-fitted.ts [--check]
// --check only tells whether the stored outlines belong to the current sources.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { displayStates, draw, merged, useStep } from "./boundaries/states.ts";
import {
  applyFit,
  encodeFit,
  lineEncoder,
  pointsOf,
  readLine,
  shoreList,
  signature,
  type FittedState,
  type StoredFile,
  type Shape,
} from "../src/data/fitted.ts";
import { FIRST_FIT_YEAR } from "../src/data/fit-periods.ts";
import { displayBorders } from "../src/globe/border-display.ts";
import {
  borderPaths,
  exteriorBorders,
  type BorderPath,
} from "../src/globe/borders.ts";

const dir = "public/data/fitted";
// Everything that the fitted outlines are made from, apart from data that
// build:data makes again itself.
const sources: string[] = [];
for (const root of ["src/data", "src/globe", "data-src", "scripts/boundaries"])
  for (const name of (await readdir(root, { recursive: true })).sort())
    if (
      root === "scripts/boundaries"
        ? name === "states.ts"
        : /\.(ts|json)$/.test(name) && !name.startsWith("events")
    )
      sources.push(`${root}/${name}`);
sources.push("scripts/build-fitted.ts", "public/data/base/coast.json");
const hash = createHash("sha256");
const drafts: string[] = [];
for (const file of sources) {
  const text = await readFile(file, "utf8");
  hash.update(file).update(text);
  // Overlays are filtered when they load. See runtimeOverlays.
  if (
    file.endsWith(".json") &&
    !file.startsWith("data-src/overlay/") &&
    /"reviewed":\s*false/.test(text)
  )
    drafts.push(file);
}
const source = hash.digest("hex");
if (process.argv.includes("--check")) {
  const saved = await readFile(`${dir}/index.json`, "utf8").catch(() => "{}");
  if (JSON.parse(saved).source !== source)
    throw Error(
      "The stored outlines are out of date. Run: node scripts/build-fitted.ts",
    );
  process.exit();
}
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
const finish = (extra: object) =>
  writeFile(`${dir}/index.json`, JSON.stringify({ source, ...extra }));
// The display leaves drafts out, but the code here reads the plain files.
if (drafts.length) {
  await finish({ drafts });
  console.warn(
    `Nothing stored, because these hold unreviewed recipes: ${drafts.join(", ")}. The browser will fit the outlines.`,
  );
  process.exit();
}

// Island groups and detours can change within a period. They count only
// once they are loaded.
useStep("detours");
const states = displayStates(FIRST_FIT_YEAR, 2024);
const files = new Map<string, FittedState[]>();
let most = 0,
  kept = 0,
  rows = 0;
// Each era has its own list of shores, so a first visit does not download the
// shores of every other year.
const ERAS = [FIRST_FIT_YEAR, 500, 1000, 1500, 1800, 1914];
const lists = ERAS.map(() => shoreList());
const eraOf = (year: number) =>
  ERAS.filter((start) => year >= start).length - 1;
type List = (typeof lists)[number];
const flat = (value: unknown) => [value].flat(Infinity) as number[];
function compare(a: number[], b: number[]) {
  if (a.length !== b.length) throw Error("Stored outline lost a point");
  a.forEach((v, i) => {
    most = Math.max(most, Math.abs(v - b[i]));
  });
}
function check(source: Shape, target: Shape, list: List) {
  const stored = encodeFit(source, target, list);
  compare(
    flat(target.coordinates),
    flat(applyFit(source, stored, list.shores).coordinates),
  );
  return stored;
}
for (const state of states) {
  const list = lists[eraOf(parseInt(state.file))];
  useStep("detours");
  const polities = merged(state);
  const source = displayBorders(polities);
  const target = draw(state, "detours", true, source);
  const lines: FittedState["lines"] = {},
    exteriors: FittedState["exteriors"] = {};
  const drawn = exteriorBorders(target);
  const shapes = target.map((f, i) => {
    if (f.properties !== polities[i].properties)
      throw Error(`${state.start}: the fit changed properties of row ${i}`);
    const old = source[i].geometry;
    const encode = lineEncoder(old, list);
    const store = (paths: BorderPath[]) =>
      paths.map(({ points, dashed }) => {
        const runs = encode(points);
        compare(flat(points), flat(readLine(pointsOf(old), runs, list.shores)));
        return { dashed, runs };
      });
    const paths = borderPaths(f),
      exterior = drawn.get(f);
    if (paths.length) lines[i] = store(paths);
    if (exterior) exteriors[i] = store(exterior);
    rows++;
    const stored = check(old, f.geometry, list);
    if (!stored) kept++;
    return stored;
  });
  const saved = files.get(state.file) ?? [];
  saved.push({
    from: state.start,
    to: state.end,
    source: signature(polities.map((f) => f.geometry)),
    shapes,
    lines,
    exteriors,
  });
  files.set(state.file, saved);
}
const sizes: number[] = [];
const shared = lists.map((list) => JSON.stringify(list.shores));
const names = shared.map(
  (text) =>
    `shores-${createHash("sha256").update(text).digest("hex").slice(0, 12)}.json`,
);
for (const [i, name] of names.entries())
  await writeFile(`${dir}/${name}`, shared[i]);
for (const [file, saved] of files) {
  const shores = names[eraOf(parseInt(file))];
  const json = JSON.stringify({ shores, states: saved } satisfies StoredFile);
  await writeFile(`${dir}/${file.replace("topojson", "json")}`, json);
  sizes.push(gzipSync(json).length);
}
await finish({ states: states.length });
sizes.sort((a, b) => a - b);
const kb = (n: number) => Math.round(n / 1024);
console.log(
  `${states.length} states in ${files.size} files, ${kb(sizes.reduce((a, b) => a + b, 0))} KB compressed; median ${kb(sizes[sizes.length >> 1])}, largest ${kb(sizes.at(-1)!)} KB`,
);
// Rounding to a millionth of a degree moves a point by half of one at most.
if (most > 5.1e-7) throw Error(`A stored point moved by ${most} degrees`);
console.log(
  `${kept} of ${rows} outlines unchanged, ${lists.map((l) => l.shores.length).join(" + ")} shared shores (${shared.map((text) => kb(gzipSync(text).length)).join(" + ")} KB compressed), largest shift ${most.toExponential(1)} degrees`,
);
