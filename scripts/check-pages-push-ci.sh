#!/usr/bin/env bash
set -euo pipefail

repo="${GITHUB_REPOSITORY:?Missing release repository}"
sha="${RELEASE_SHA:?Missing release SHA}"
api="repos/$repo/actions"

if ! run=$(gh api --method GET "$api/workflows/ci.yml/runs" \
  -f event=push -f branch=main -f head_sha="$sha" -F per_page=100 |
  jq -er --arg repo "$repo" --arg sha "$sha" '
    select(.total_count == (.workflow_runs | length))
    | [.workflow_runs[] | select(
        .event == "push" and .head_branch == "main" and .head_sha == $sha
        and .repository.full_name == $repo and .head_repository.full_name == $repo
      )]
    | select(length > 0 and all(.[]; (.run_number | type) == "number"))
    | max_by(.run_number)
    | select(.status == "completed" and .conclusion == "success"
        and (.id | type) == "number" and .id > 0
        and (.run_attempt | type) == "number" and .run_attempt > 0)
    | [.id, .run_attempt] | @tsv'); then
  echo "Cannot verify completed, successful push CI on main at $sha." >&2
  exit 1
fi
IFS=$'\t' read -r run_id attempt <<< "$run"
echo "Checking push CI run $run_id, attempt $attempt, at $sha."

if ! gh api --method GET "$api/runs/$run_id/attempts/$attempt/jobs" -F per_page=100 |
  jq -e --argjson id "$run_id" --arg sha "$sha" '
    select(.total_count == (.jobs | length))
    | .jobs as $jobs
    | all(["Quality", "Static export (root)", "Static export (pages)"][];
        . as $name
        | [$jobs[] | select(.name == $name)]
        | length == 1 and all(.[]; .run_id == $id and .head_sha == $sha
            and .status == "completed" and .conclusion == "success"))
  ' > /dev/null; then
  echo "Push CI run $run_id attempt $attempt must pass all three required jobs in that attempt." >&2
  exit 1
fi

if ! gh api "$api/runs/$run_id" |
  jq -e --argjson attempt "$attempt" '
    .run_attempt == $attempt and .status == "completed" and .conclusion == "success"
  ' > /dev/null; then
  echo "Could not confirm push CI run $run_id attempt $attempt is still the latest successful attempt." >&2
  exit 1
fi
echo "Verified all three required jobs in push CI run $run_id attempt $attempt."
