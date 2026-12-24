import { america1000Changed } from "./america-1000-camera.ts";
import { africa1000Changed } from "./africa-1000-camera.ts";
import { southLater } from "./south-1000-camera.ts";
import { maritimeContacts } from "./sea-1000-camera.ts";
import { auditBudget } from "./budget.ts";
import { southContacts } from "./south-500-camera.ts";
import { seaContacts } from "./sea-500-camera.ts";
import { medievalContacts, laterContacts } from "./east-500-camera.ts";
import { eastContacts } from "./east-ce-camera.ts";
import { africaContacts } from "./africa-camera.ts";
import { europeContacts } from "./europe-camera.ts";
import { westContacts } from "./west-camera.ts";
import { contactCamera } from "./central-camera.ts";
import { interior } from "./interior.ts";
import { difference } from "./verify-views.ts";
import {
  africa500,
  africaCE,
  europe500,
  west500,
  europeCE,
  westCE,
  centralCE,
  southCE,
  seaCE,
  south500,
  sea500,
  east500,
  eastCE,
  africa,
  europe,
  sea,
  central,
  west,
  south,
  root,
  out,
  docs,
  get,
  hash,
  name,
} from "./regional-views.ts";
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { strict as assert } from "node:assert";
import { strips } from "./baseline.ts";
import jpeg from "jpeg-js";
import { format } from "prettier";
const archive = root + "pre-south/" + name + "/screens/";
const previous = !sea ? null : get(docs + "pre-south/" + name + "-views.json");
const old = !sea ? null : get(archive + "index.json", previous.index);
const east = !sea ? null : get(docs + "views.json");
const eastIndex = !sea ? null : get(root + "screens/index.json", east.index);
const oldLedger = !sea ? null : get(archive + "ledger.json", previous.ledger);
const eastLedger = !sea ? null : get(root + "screens/ledger.json", east.ledger);
const regression: number[][] = [];
const priorRegion = west ? "0-central-north-asia" : "0-south-asia";
const sd = root + priorRegion + "/screens/";
const priorReport =
  central || west ? get(docs + priorRegion + "-views.json") : null;
const priorSources =
  central || west ? get(sd + "ledger.json", priorReport.ledger) : null;
const comparisons: (string | number)[][] = [];
const index = hash(readFileSync(out + "index.json"));
const folder = out + index + "/",
  files = new Set<string>();
async function expectFrame(name: string) {
  assert(!files.has(name), name);
  if (process.argv.includes("--follow")) {
    const deadline = Date.now() + 300000;
    while (!existsSync(folder + name)) {
      assert(Date.now() < deadline, "Missing " + name);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  files.add(name);
}
const years = [],
  countries = [],
  report = [],
  ledger = [];
for (const { v, digest, start, end, choices, frames, changed } of get(
  out + "index.json",
)) {
  const plan = get(out + v + ".json", digest);
  assert.deepEqual(plan.frames, frames);
  if (!sea) {
    assert.equal(changed, plan.before !== plan.after);
    assert.equal(
      changed,
      name === "3-north-america-caribbean-replay"
        ? america1000Changed(start)
        : name === "3-africa-atlantic"
          ? africa1000Changed(start)
          : africa500
            ? start >= 536 && end <= 869
            : africaCE
              ? end <= 394
              : centralCE
                ? (start >= 387 && end <= 409) ||
                  start === 451 ||
                  start === 1482
                : europe500 || west500 || southCE || westCE || europeCE
                  ? true
                  : seaCE
                    ? start >= 207
                    : south500
                      ? (name === "3-south-asia" ? southLater : southContacts)(
                          v,
                        ).length > 0
                      : sea500
                        ? (name === "3-southeast-asia"
                            ? maritimeContacts
                            : seaContacts)(v).length > 0
                        : east500
                          ? (name === "3-east-asia"
                              ? laterContacts
                              : medievalContacts)(v).length > 0
                          : eastCE
                            ? eastContacts(start, choices).length > 0
                            : africa
                              ? africaContacts(start).length > 0
                              : europe
                                ? europeContacts(v).length > 0
                                : west
                                  ? westContacts(v).length > 0
                                  : south
                                    ? v >= 50 && v <= 105
                                    : central && !!contactCamera(v),
    );
  } else {
    const prior = old.find((a: { v: number }) => a.v === v);
    const priorPlan = get(archive + v + ".json", prior.digest);
    assert.equal(plan.before, priorPlan.after);
    assert.deepEqual(
      plan.replay.map((i: number) => frames[i]),
      prior.frames,
    );
    const eastFrames = eastIndex.find((a: { v: number }) => a.v === v)?.frames;
    for (const [i, j] of plan.eastReplay)
      assert.deepEqual(eastFrames[i], frames[j]);
  }
  for (let y = start; y <= end; y++) if (y) years.push([y, v, choices]);
  const entries: [number, number, string, number][] = [];
  const pace = auditBudget();
  for (let i = 0; i < frames.length; i++) {
    await pace();
    const file = v + "-new-" + i + ".jpg";
    await expectFrame(file);
    const bytes = readFileSync(folder + file),
      image = jpeg.decode(bytes);
    assert.equal(image.width, 384);
    assert.equal(image.height, 384);
    const current = hash(bytes);
    entries.push([v, i, current, strips(image)]);
    if (!sea) {
      const prior = v + "-old-" + i + ".jpg";
      if (changed) await expectFrame(prior);
      const previous = changed ? readFileSync(folder + prior) : bytes;
      const old = changed ? hash(previous) : current;
      const decoded = old === current ? undefined : jpeg.decode(previous).data;
      const delta = decoded ? difference(decoded, image.data) : 0;
      const inside =
        decoded && delta ? interior(decoded, image.data, image.width) : 0;
      comparisons.push([v, i, old, current, delta, inside]);
    }
  }
  function compare(i: number, j: number, isEast: boolean) {
    const row = (isEast ? eastLedger : oldLedger).find(
      ([s, k]: number[]) => s === v && k === i,
    );
    const bytes = readFileSync(
      (isEast ? root + "screens/stable/" : archive + previous.index + "/") +
        v +
        "-new-" +
        i +
        ".jpg",
    );
    assert.equal(hash(bytes), row[isEast ? 3 : 2]);
    const n =
      hash(bytes) === entries[j][2]
        ? 0
        : difference(
            jpeg.decode(bytes).data,
            jpeg.decode(readFileSync(folder + v + "-new-" + j + ".jpg")).data,
          );
    comparisons.push([isEast ? "east" : "sea", v, i, j, n]);
  }
  plan.replay.forEach((j: number, i: number) => compare(i, j, false));
  for (const [i, j] of plan.eastReplay) compare(i, j, true);
  if (central || west)
    for (const [i, j] of plan.regression) {
      const snapshot = priorReport.report.find((x: { v: number }) => x.v === v);
      const original = get(sd + v + ".json", snapshot.digest);
      assert.deepEqual(original.frames[i], frames[j]);
      const expected = priorSources.find(
        ([s, k]: number[]) => s === v && k === i,
      );
      const bytes = readFileSync(
        sd + priorReport.index + "/" + v + "-new-" + i + ".jpg",
      );
      assert.equal(hash(bytes), expected[2]);
      const previous = readFileSync(folder + v + "-old-" + j + ".jpg");
      const current = readFileSync(folder + v + "-new-" + j + ".jpg");
      const data = jpeg.decode(bytes).data;
      regression.push([
        v,
        i,
        j,
        difference(data, jpeg.decode(previous).data),
        difference(data, jpeg.decode(current).data),
      ]);
    }
  ledger.push(...entries);
  for (const [i, [, output, part, id]] of plan.list.entries()) {
    const { overview, walk, sides, whole } = plan.components[i];
    const country = plan.countries.find(([key]: string[]) => key === id)[1];
    assert(whole && walk.length && new Set(sides).size === 2);
    const cameras = new Set<number>([overview, country, ...walk, ...sides]);
    countries.push([
      v,
      id,
      output,
      part,
      country,
      overview,
      walk,
      sides,
      [...cameras].filter((j) => entries[j][3]),
    ]);
  }
  for (const [, pairs] of plan.exposures) {
    assert(pairs.length);
    for (const [a, b] of pairs)
      assert(
        frames[a][2] === 0.08 &&
          frames[b][2] === 0.08 &&
          frames[a][1] < frames[b][1],
      );
  }
  report.push({
    v,
    digest,
    captures: hash(JSON.stringify(entries)),
    parts: plan.list.length,
    exposures: plan.exposures.length,
    transfers: plan.transfers,
    frames: frames.length,
    strips: entries.filter((x) => x[3]).length,
  });
}
assert.deepEqual(files, new Set(readdirSync(folder)));
assert.equal(countries.length, get(docs + name + "-islands.json").size);
const save = (n: string, a: unknown[]) => {
  const s = JSON.stringify(a);
  writeFileSync(out + n + ".json", s);
  return hash(s);
};
assert.equal(comparisons.length, sea ? 3228 : ledger.length);
if (central) assert.equal(regression.length, 89);
if (west) assert.equal(regression.length, 3015);
const result = {
  ...(central || west ? { regression } : {}),
  comparisons: save("comparisons", comparisons),
  index,
  countries: save("countries", countries),
  years: save("years", years),
  ledger: save("ledger", ledger),
  report,
};
writeFileSync(
  docs + name + "-views.json",
  await format(JSON.stringify(result), { parser: "json" }),
);
console.log(
  years.length,
  countries.length,
  ledger.length,
  report.reduce((s, x) => s + x.strips, 0),
);
