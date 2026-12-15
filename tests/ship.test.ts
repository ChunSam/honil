import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

// A stand-in for the GitHub CLI that answers with what --jq would print.
const gh = `#!/bin/bash
echo "$*" >> "$LOG"
case "$*" in
  *"--json headRefOid"*) echo HEAD1 ;;
  *"--json state,baseRefName"*) echo "\${INFO:-OPEN main false HEAD1}" ;;
  *"--json title"*) echo "\${TITLE:-7-1: something}" ;;
  *"--json state "*) if [ -e "$LOG.merged" ]; then echo MERGED; else echo OPEN; fi ;;
  *"--json mergeCommit"*) echo MERGE1 ;;
  *"--event pull_request --commit HEAD1"*) echo "\${PR_RUN-11}" ;;
  *"--event push --commit MERGE1"*) echo "\${PUSH_RUN-22}" ;;
  "run view 11"*) echo "\${CHECK:-completed success success}" ;;
  "run view 22"*) echo "\${DEPLOY:-completed success success}" ;;
  "pr checks"*) exit "\${CHECKS:-0}" ;;
  "pr merge"*) [ -n "$REFUSE" ] && exit 1; touch "$LOG.merged" ;;
  *) echo "unexpected: $*" >&2; exit 9 ;;
esac
`;
function ship(env: Record<string, string> = {}, args = ["7"], merged = false) {
  const dir = mkdtempSync(join(tmpdir(), "ship-"));
  const log = join(dir, "log");
  writeFileSync(join(dir, "gh"), gh, { mode: 0o755 });
  writeFileSync(log, "");
  if (merged) writeFileSync(log + ".merged", "");
  const { status, stdout } = spawnSync("bash", ["scripts/ship.sh", ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: dir + ":" + process.env.PATH,
      LOG: log,
      SHIP_POLL: "0.05",
      SHIP_REGISTER: "1",
      SHIP_TIMEOUT: "1",
      ...env,
    },
  });
  return {
    status,
    stdout,
    tried: readFileSync(log, "utf8").includes("pr merge"),
    merged: existsSync(log + ".merged"),
  };
}

it("merges the checked commit and confirms its deploy", () => {
  expect(ship()).toEqual({
    status: 0,
    stdout: "merged: MERGE1\ndeployed: MERGE1\n",
    tried: true,
    merged: true,
  });
});

it.each([
  ["CI failed", { CHECK: "completed failure failure" }],
  ["the check job was skipped", { CHECK: "completed success skipped" }],
  ["CI never finishes", { CHECK: "in_progress  missing" }],
  ["CI never registers", { PR_RUN: "" }],
  ["another check failed", { CHECKS: "1" }],
  ["the title awaits review", { TITLE: "7-1 (Awaiting human review)" }],
  ["the PR is a draft", { INFO: "OPEN main true HEAD1" }],
  ["the head moved", { INFO: "OPEN main false HEAD2" }],
])("does not merge when %s", (_, env) => {
  expect(ship(env)).toMatchObject({ status: 1, stdout: "", tried: false });
});

it("reports a refused merge as not merged", () => {
  expect(ship({ REFUSE: "1" })).toMatchObject({ status: 1, stdout: "" });
});

it.each([
  ["fails", { DEPLOY: "completed failure failure" }],
  ["is skipped", { DEPLOY: "completed success skipped" }],
  ["never starts", { PUSH_RUN: "" }],
])("separates merged from deployed when the deploy %s", (_, env) => {
  expect(ship(env)).toMatchObject({ status: 2, stdout: "merged: MERGE1\n" });
});

it("rechecks only the deploy", () => {
  expect(ship({}, ["7", "--deploy-only"], true)).toMatchObject({
    status: 0,
    tried: false,
  });
  expect(ship({}, ["7", "--deploy-only"])).toMatchObject({ status: 1 });
});

it.each([[[]], [["x"]], [["7", "--force"]]])("rejects %j", (args) => {
  expect(ship({}, args)).toMatchObject({ status: 1, tried: false });
});
