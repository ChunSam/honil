import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { batchArgs } from "./batch-args.ts";
import { participants } from "./participants.ts";
import { auditBudget } from "./budget.ts";
export async function regionalLedger(
  name: string,
  output = "docs/review/boundaries/",
) {
  const pace = auditBudget();
  const extra = ["state,first,last,window,adjacent,maxKm"];
  let total = 0;
  const studies = new Map<string, Set<string>>();
  const dir = "coverage/boundaries/" + name + "/",
    docs = "docs/review/boundaries/";
  const report = JSON.parse(readFileSync(docs + name + ".json", "utf8"));
  function get(name: string, digest: string) {
    const s = readFileSync(dir + name + ".json", "utf8");
    assert.equal(createHash("sha256").update(s).digest("hex"), digest);
    return JSON.parse(s);
  }
  const catalog = get("catalog", report.catalog),
    states = get("states", report.ledger);

  const names = JSON.parse(readFileSync("public/data/names/ko.json", "utf8"));
  const summary = [
    "owner,name,first,last,dry,offshore,mixed,studyKeys,exposures,maxKm,window",
  ];
  const entries = new Map<
    string,
    { start: number; end: number; flags: number; max: number; key: string }
  >();
  for (const { v, dates, holds, observation } of states) {
    await pace();
    const active = new Set<string>();
    const data = get(
      String(observation),
      report.observations[observation].digest,
    );
    for (const [id, , key] of holds) {
      if (!studies.has(id)) studies.set(id, new Set());
      studies.get(id)!.add(key);
      active.add(id);
      const row = entries.get(id) ?? {
        start: dates[0],
        end: dates[1],
        flags: 0,
        max: 0,
        key: "",
      };
      row.end = dates[1];
      entries.set(id, row);
    }
    for (const [j, r] of data.results.entries()) {
      if (r.exposed <= 0.001) continue;
      const { local, adjacent } = participants(active, r.ids);
      total += new Set(r.ids).size;
      for (const id of adjacent)
        extra.push(
          [
            v,
            ...dates,
            '"' + catalog.windows[j][0] + '"',
            id,
            r.maximum ?? "",
          ].join(","),
        );
      for (const id of local) {
        const e = entries.get(id);
        assert(e);
        e.flags++;
        if (r.maximum > e.max) {
          e.max = r.maximum;
          e.key = catalog.windows[j][0];
        }
      }
    }
  }
  assert.equal(entries.size, report.expected.countries);
  for (const [id, e] of entries) {
    const keys = [...studies.get(id)!];
    const counts = report.byId[id];
    assert.equal(
      keys.reduce((n, k) => n + report.research[k], 0),
      counts[0] + counts[1] + counts[2],
    );
    summary.push(
      [
        id,
        names[id],
        e.start,
        e.end,
        ...counts,
        keys.length,
        e.flags,
        e.max.toFixed(3),
        '"' + e.key + '"',
      ].join(","),
    );
  }
  writeFileSync(output + name + "-coast.csv", summary.join("\n") + "\n");

  const local = [...entries.values()].reduce((s, e) => s + e.flags, 0);
  assert.equal(local + extra.length - 1, total);
  writeFileSync(output + name + "-adjacent.csv", extra.join("\n") + "\n");
  return [total, local, extra.length - 1];
}
if (import.meta.main) await regionalLedger(batchArgs(process.argv).name);
