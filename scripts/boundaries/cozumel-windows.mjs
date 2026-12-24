import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { docs, root, get } from "./regional-views.ts";
const name = "3-north-america-caribbean-replay",
  dir = root + name + "/";
const summary = get(docs + name + ".json"),
  states = get(dir + "states.json", summary.ledger);
const { windows } = get(dir + "catalog.json", summary.catalog);
const observations = summary.observations.map(({ digest }, i) =>
  get(dir + i + ".json", digest),
);
const rows = ["window,view,first,last,owners,exposedKm,maxKm,unfilledKm2"];
for (const state of states) {
  const data = observations[state.observation];
  const old = rows.length;
  for (const [k, result] of data.results.entries()) {
    if (result.exposed <= 0.001) continue;
    rows.push(
      [
        '"' + windows[k][0] + '"',
        state.v,
        ...state.dates,
        result.ids.join("|"),
        result.exposed,
        result.maximum,
        result.unfilled,
      ].join(","),
    );
  }
  assert.equal(
    rows.length - old,
    summary.observations[state.observation].exposures,
  );
}
writeFileSync(docs + name + "-windows.csv", rows.join("\n") + "\n");
