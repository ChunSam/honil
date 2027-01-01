import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

// A stand-in for the GitHub CLI that answers with what --jq would print.
const gh = `#!/bin/bash
case "$*" in
  *"/compare/MINE...main"*) [ "$FAIL" = compare ] && exit 1; echo "$NEWER" ;;
  *"/deployments?"*) [ "$FAIL" = list ] && exit 1; echo "$DEPLOYED" ;;
  *"/deployments/1/statuses"*) [ "$FAIL" = states ] && exit 1; echo "$STATES" ;;
  *"/deployments/2/statuses"*) echo success ;;
  *) echo "unexpected: $*" >&2; exit 9 ;;
esac
`;
function guard(env: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "guard-"));
  const output = join(dir, "output");
  writeFileSync(join(dir, "gh"), gh, { mode: 0o755 });
  writeFileSync(output, "");
  const { status } = spawnSync("bash", ["scripts/deploy-guard.sh"], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: dir + ":" + process.env.PATH,
      GITHUB_REPOSITORY: "o/r",
      GITHUB_SHA: "MINE",
      GITHUB_OUTPUT: output,
      NEWER: "NEW1\nNEW2",
      DEPLOYED: "1 NEW2\n2 OLD1",
      STATES: "success\nin_progress",
      ...env,
    },
  });
  return { status, output: readFileSync(output, "utf8") };
}

it.each([
  ["is live", {}],
  ["was live before an older one replaced it", { STATES: "inactive\nsuccess" }],
  ["is listed behind older deployments", { DEPLOYED: "2 OLD1\n1 NEW1" }],
])("skips when a newer commit %s", (_, env) => {
  expect(guard(env)).toEqual({ status: 0, output: "deploy=false\n" });
});

it.each([
  ["this is main's head, also on a re-run", { NEWER: "" }],
  ["newer commits are not deployed yet", { DEPLOYED: "2 OLD1" }],
  ["nothing was ever deployed", { DEPLOYED: "" }],
  ["the newer deployment failed", { STATES: "failure\nin_progress" }],
  ["only this commit was deployed", { DEPLOYED: "2 MINE" }],
])("deploys when %s", (_, env) => {
  expect(guard(env)).toEqual({ status: 0, output: "deploy=true\n" });
});

it.each(["compare", "list", "states"])(
  "fails without deploying when the %s request fails",
  (FAIL) => {
    expect(guard({ FAIL })).toEqual({ status: 1, output: "" });
  },
);
