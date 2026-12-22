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

# The default invocation is still a read-only gate for release operators.
if [[ ${1:-} == --fetch-pages ]]; then
  name="reader-pages-$sha-$attempt"
  if ! artifact=$(gh api "$api/runs/$run_id/artifacts?per_page=100" |
    jq -er --arg name "$name" '
      select(.total_count == (.artifacts | length))
      | [.artifacts[] | select(.name == $name)]
      | select(length == 1) | .[0]
      | select(.expired == false and (.id | type) == "number" and .id > 0
          and (.digest | test("^sha256:[a-f0-9]{64}$")))
      | [.id, .digest] | @tsv'); then
    echo "Missing or invalid $name. Re-run all jobs of push CI $run_id and check the results." >&2
    exit 1
  fi
  IFS=$'\t' read -r id digest <<< "$artifact"
  cd "${RUNNER_TEMP:?Missing runner temporary directory}"
  gh api "$api/artifacts/$id/zip" > candidate.zip
  printf '%s  candidate.zip\n' "${digest#sha256:}" | sha256sum --check -
  test "$(unzip -Z1 candidate.zip)" = artifact.tar
  unzip -p candidate.zip artifact.tar > artifact.tar
  tar -xOf artifact.tar ./release.json |
    jq -es --arg sha "$sha" --arg prefix "${NEXT_PUBLIC_BASE_PATH:?Missing Pages prefix}" '
      length == 1 and .[0].commit == $sha and .[0].basePath == $prefix' >/dev/null
  echo "Verified artifact $id ($digest) from push CI $run_id attempt $attempt."
fi
