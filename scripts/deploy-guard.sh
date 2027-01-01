#!/bin/bash
# Decide whether this commit may replace the live site. CI runs can finish out
# of order, so an older main commit may reach the deploy job after a newer one.
# Needs GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_OUTPUT and an authenticated gh.
# Writes deploy=true or deploy=false. Any API error fails the job: no deploy.
set -euo pipefail
repo="repos/$GITHUB_REPOSITORY"

decide() {
  echo "deploy=$1" >>"$GITHUB_OUTPUT"
  echo "$2"
  exit 0
}

# Commits on main after this one. None for main's head, so re-running its
# deploy job always deploys. A commit outside main's history lists none either.
newer=$(gh api --paginate "$repo/compare/$GITHUB_SHA...main?per_page=100" \
  --jq 'select(.status == "ahead") | .commits[].sha')
[ -n "$newer" ] || decide true "No newer commit on main; deploying."

# A newer commit counts only if it was deployed: its CI may still run or fail.
# A skipped deploy job also records a success for its own commit. That is safe,
# because it is skipped only when a still newer commit has been deployed.
deployments=$(gh api "$repo/deployments?environment=github-pages&per_page=100" \
  --jq '.[] | "\(.id) \(.sha)"')
while read -r id sha; do
  grep -qxF -- "$sha" <<<"$newer" || continue
  # "success" stays in the history after a later deployment marks it inactive.
  states=$(gh api "$repo/deployments/$id/statuses?per_page=100" --jq '.[].state')
  if grep -qx success <<<"$states"; then
    decide false "::notice::Skipped: newer commit $sha is already deployed."
  fi
done <<<"$deployments"

decide true "No newer commit has been deployed yet; deploying."
