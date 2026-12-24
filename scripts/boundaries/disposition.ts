import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";

const docs = "docs/review/boundaries/",
  dir = "coverage/boundaries/";
const read = (file: string) => readFileSync(file, "utf8");
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const aks = (code: string) => "https://encykorea.aks.ac.kr/Article/E" + code;
const sources: Record<string, string> = {
  unification:
    "https://asia-archive.si.edu/learn/for-educators/teaching-china-with-the-smithsonian/explore-by-dynasty/qin-dynasty/",
  shang: "https://ehrafarchaeology.yale.edu/traditions/af52/summary",
  langya: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2841902/",
  fujian:
    "https://data.fjdsfzw.org.cn/upload/Annals/2011/%E6%80%BB%E6%A6%82%E8%BF%B0/epub/ops/23.htm",
  red: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7820486/",
  coloa:
    "https://academic.oup.com/edited-volume/42054/chapter-abstract/355847593",
  hk: "https://www.chunghwabook.com.hk/upload/files/2022/11_04/f463b8a4f47c6200ba4cce4e371aa0f7.pdf#page=10",
  zhou: "https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web2476/site/attach/0/4nj-1-2/%E8%88%9F%E5%B1%B1%E5%B9%B4%E9%89%B4%EF%BC%882022%EF%BC%89.pdf#page=68",
  go: aks("0003937"),
  sam: aks("0026922"),
  jin: "https://db.history.go.kr/diachronic/level.do?levelId=nh_004_0060_0010_0010",
  byeon: aks("0022968"),
  dok: aks("0015965"),
  jinhan: aks("0054977"),
  gog: aks("0071978"),
  ok: aks("0038760"),
  ye: aks("0016693"),
};
for (const key of "S004 S006 S007 S028 S031 S032 S033 S039 S040 S041 S043 S044 S046 S089 S110 S113 S114 S115 H028".split(
  " ",
))
  sources[key] =
    "https://zh.wikisource.org/zh-hant/" +
    encodeURIComponent(key.startsWith("S") ? "史記" : "漢書") +
    "/%E5%8D%B7" +
    key.slice(1);
const study = read(docs + "east-research.tsv");
const findings = new Map(
  study
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => {
      const [id, a, b, s, scope, limit] = line.split("\t");
      const refs = s.split(",");
      assert(scope && limit && refs.every((k) => sources[k]));
      return [id, { a: +a, b: +b, refs, scope, limit }];
    }),
);
const issues: Record<string, string> = {
  "common-frontier":
    "Dry segment shared with a neighbour. Extending it to sea would reallocate land. Check both parties in B07.",
  "near-shore":
    "Dry edge near modern water. No secure evidence that land seaward of this edge belonged to this polity.",
  "coast-cut":
    "Mixed land and water. The crossing cannot distinguish a missing headland from a deliberately excluded bay or dependency.",
  "ocean-mask":
    "Offshore vector. Water occludes the original line. No supported landfall on either side of the water crossing.",
};
const sectors = new Set(
  "liaodong shandong yangtze zhejiang fujian pearl red-river north-korea samhan".split(
    " ",
  ),
);
export function assess(key: unknown[], basis: string, sector: string) {
  const [id, rows, from, to, edge, owners] = key as [
    string,
    number[],
    number,
    number,
    number[][],
    string[],
  ];
  const item = findings.get(id);
  assert(
    item && item.a <= from && from <= to && to <= item.b,
    id + " " + from + " " + to,
  );
  assert(
    rows.length &&
      owners.includes(id) &&
      edge.length === 2 &&
      sectors.has(sector) &&
      Object.hasOwn(issues, basis),
  );
  const neighbours = owners.filter((x) => x !== id);
  if (basis === "common-frontier") assert(neighbours.length);
  let time = "No dated line for this interval.";
  if (id === "Q827040" && sector === "pearl" && (from < -204 || to > -112))
    time =
      "Lantau transition outside the approved period. No extension across a change of authority.";
  if (id === "Q7209")
    time =
      to < -111
        ? "Do not backdate the southern annexations or a later district inventory."
        : "The district inventory is not a coastline survey for this view.";
  if (id === "Q1936158")
    time =
      to < -221
        ? "Before Qin administration. Later Minzhong is not a proxy."
        : from < -206
          ? "The Qin and succession period requires separate evidence of effective authority."
          : "Separate restoration from conflicts with Dongou and later annexation.";
  if (["Q11180205", "Q17036011", "Q13414776"].includes(id))
    time =
      from < -206
        ? "The account of partition postdates at least part of this interval."
        : "The grant and subsequent effective control need separate evidence.";
  if (id === "Q713397")
    time =
      from <= -82
        ? "Do not backdate the district list across the 82 BCE reorganisation."
        : "Later commandery records do not identify the local frontier.";
  const refs = new Set(item.refs);
  for (const other of neighbours)
    for (const ref of findings.get(other)?.refs ?? []) refs.add(ref);
  if (["Q837855", "Q34756"].includes(id) && from <= -221 && to >= -221) {
    time =
      "Chronology conflict. The interval straddles the 221 BCE conquest of Qi. Do not treat either pre-conquest or post-conquest jurisdiction as continuous.";
    for (const r of ["S006", "S046", "unification"]) refs.add(r);
  }
  if (id === "Q28405" && to === -108)
    time =
      "The four-commandery outcome does not locate the pre-conquest coastal boundary in the terminal year.";
  if (id === "Q827040" && to === -111 && sector !== "pearl")
    time =
      "The transition to nine commanderies is not a dated coast or a stable frontier.";
  return {
    key,
    sector,
    basis,
    neighbours,
    refs: [...refs],
    issue: issues[basis],
    scope: item.scope,
    limit: item.limit,
    time,
    credit: 0,
  };
}
export function checkQueue(indices: number[], n: number, distinct: number) {
  assert.equal(indices.length, n);
  assert.equal(new Set(indices).size, distinct);
}
if (import.meta.main) {
  const forward = JSON.parse(read(docs + "coast-review.json"));
  function checked(file: string, expected: string) {
    const s = read(dir + file + ".jsonl");
    assert.equal(hash(s), expected);
    return s
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));
  }
  const keys = checked("investigation", forward.investigation);
  const queue = read(docs + "coastal-queue.csv");
  const index = new Map(
    queue
      .trim()
      .split("\n")
      .slice(1)
      .map((l) => {
        const [id, source, from, to, n, unique, ...counts] = l.split(",");
        return [
          [id, source].join(),
          {
            from: +from,
            to: +to,
            n: +n,
            unique: +unique,
            counts: counts.slice(0, 4).map(Number),
            actual: [0, 0, 0, 0],
            seen: [] as number[],
          },
        ];
      }),
  );
  const ledger: string[] = [],
    seen: number[] = [];
  const covered = new Set<string>();
  for (const { view, output, part, id, entries } of checked(
    "coast-review",
    forward.ledger,
  )) {
    for (const [
      ring,
      edge,
      arc,
      kind,
      distance,
      ,
      status,
      basis,
      sector,
      i,
    ] of entries) {
      if (status !== "unverified" || basis === "inland-screen") continue;
      const key = keys[i];
      assert.equal(key[0], id);
      const row = index.get([id, key[1].join("|")].join());
      assert(row && row.from <= key[2] && row.to >= key[3]);
      const decision = assess(key, basis, sector);
      row.actual[
        ["coast-cut", "ocean-mask", "near-shore", "common-frontier"].indexOf(
          basis,
        )
      ]++;
      row.seen.push(i);
      seen.push(i);
      covered.add(id);
      ledger.push(
        JSON.stringify({
          view,
          output,
          part,
          ring,
          edge,
          arc,
          kind,
          distance,
          i,
          ...decision,
        }),
      );
    }
  }
  for (const row of index.values()) {
    checkQueue(row.seen, row.n, row.unique);
    assert.deepEqual(row.actual, row.counts);
  }
  assert.deepEqual(covered, new Set(findings.keys()));
  const out = ledger.join("\n") + "\n";
  writeFileSync(dir + "east-holds.jsonl", out);
  const result = {
    study: hash(study),
    queue: hash(queue),
    forward: forward.ledger,
    investigation: forward.investigation,
    ledger: hash(out),
    polities: covered.size,
    groups: index.size,
    occurrences: seen.length,
    distinct: new Set(seen).size,
    credit: 0,
    sources,
  };
  writeFileSync(
    docs + "east-holds.json",
    await format(JSON.stringify(result), { parser: "json" }),
  );
  console.log(result.ledger, result.occurrences);
}
