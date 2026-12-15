#!/bin/bash
# Merge a PR the user has already agreed to merge, then confirm its deploy.
#   scripts/ship.sh PR               wait for CI, squash-merge, wait for deploy
#   scripts/ship.sh PR --deploy-only only re-check the deploy of a merged PR
# Exit codes: 1 = not merged, 2 = merged but the deploy is not confirmed.
# Both runs are matched by commit SHA; "latest run" may belong to another commit.
# Works with the bash 3.2 that macOS ships.
set -uo pipefail

pr=${1:-}
mode=${2:-}
poll=${SHIP_POLL:-8}
case "$pr" in
'' | *[!0-9]*)
  echo "Usage: scripts/ship.sh PR_NUMBER [--deploy-only]" >&2
  exit 1
  ;;
esac
case "$mode" in
'' | --deploy-only) ;;
*)
  echo "Unknown option: $mode" >&2
  exit 1
  ;;
esac
cd "$(dirname "$0")/.." || exit 1

code=1
die() {
  echo "ship: $*" >&2
  exit "$code"
}
field() { gh pr view "$pr" --json "$1" --jq ".$1"; }

# Print the id of the CI run for an event and commit, waiting for it to appear.
find_run() {
  local event=$1 sha=$2 id errors=0 limit=$((SECONDS + ${SHIP_REGISTER:-180}))
  while [ "$SECONDS" -lt "$limit" ]; do
    if id=$(gh run list --workflow ci.yml --event "$event" --commit "$sha" \
      --limit 1 --json databaseId --jq '.[0].databaseId // empty'); then
      errors=0
      [ -n "$id" ] && echo "$id" && return 0
    else
      errors=$((errors + 1))
      [ "$errors" -ge 3 ] && return 1
    fi
    sleep "$poll"
  done
  echo "ship: no $event run registered for $sha" >&2
  return 1
}

# Succeed only if the run completes and the named job really succeeded
# (a skipped job is not a success).
wait_job() {
  local id=$1 job=$2 state errors=0 limit=$((SECONDS + ${SHIP_TIMEOUT:-1800}))
  while [ "$SECONDS" -lt "$limit" ]; do
    if state=$(gh run view "$id" --json status,conclusion,jobs --jq \
      "[.status, .conclusion, ([.jobs[] | select(.name == \"$job\") | .conclusion][0] // \"missing\")] | join(\" \")"); then
      errors=0
      case "$state" in
      "completed success success") return 0 ;;
      completed*)
        echo "ship: run $id ended: $state" >&2
        return 1
        ;;
      esac
    else
      errors=$((errors + 1))
      [ "$errors" -ge 3 ] && return 1
    fi
    sleep "$poll"
  done
  echo "ship: run $id timed out" >&2
  return 1
}

check_open() {
  local info title
  info=$(gh pr view "$pr" --json state,baseRefName,isDraft,headRefOid --jq \
    '[.state, .baseRefName, (.isDraft | tostring), .headRefOid] | join(" ")') ||
    die "cannot read PR $pr"
  [ "$info" = "OPEN main false $head" ] ||
    die "PR $pr is not ready or changed: $info (expected head $head)"
  title=$(field title) || die "cannot read the title"
  if echo "$title" | grep -qiE 'awaiting( human)? review'; then
    die "the title still says it awaits review; after approval run: gh pr edit $pr --title ..."
  fi
}

if [ -z "$mode" ]; then
  head=$(field headRefOid) || die "cannot read PR $pr"
  check_open
  run=$(find_run pull_request "$head") || die "CI did not start; not merged"
  wait_job "$run" check || die "CI did not pass; not merged"
  gh pr checks "$pr" >/dev/null || die "another check did not pass; not merged"
  check_open
  gh pr merge "$pr" --squash --delete-branch --match-head-commit "$head" ||
    echo "ship: merge command failed, checking the PR state" >&2
fi

[ "$(field state)" = MERGED ] || die "PR $pr is not confirmed as merged"
code=2
sha=$(gh pr view "$pr" --json mergeCommit --jq '.mergeCommit.oid // empty')
[ -n "$sha" ] || die "merged, but the merge commit is unknown"
echo "merged: $sha"
run=$(find_run push "$sha") || die "merged, but no deploy run was found"
wait_job "$run" deploy ||
  die "merged, but not deployed: gh run view $run --web"
echo "deployed: $sha"
