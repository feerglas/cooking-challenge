#!/bin/sh
# Print "records" only with positive evidence. Unknown history, incomplete
# checks and unavailable GitHub metadata must all take the full path.
set -eu

records_only() {
  case "$GITHUB_EVENT_NAME" in
    push) sh scripts/administrative-diff.sh "$BEFORE" "$GITHUB_SHA" ;;
    pull_request)
      # First compare the complete proposed merge with its base. A new
      # documentation PR needs no previous run.
      if sh scripts/administrative-diff.sh "$PR_BASE" "$GITHUB_SHA"; then
        return 0
      else
        [ "$?" -eq 1 ] || return 1
      fi

      # A code PR followed by a records-only push must not turn a failed
      # or cancelled build green. Match the previous head AND the tested
      # base (encoded in run-name), not just the last commit's paths.
      [ "$PR_ACTION" = synchronize ] && [ "$PR_REPO" = "$GITHUB_REPOSITORY" ] || return 1
      [ -n "$BEFORE" ] && [ -n "$PR_HEAD" ] || return 1
      sh scripts/administrative-diff.sh "$BEFORE" "$PR_HEAD" || return 1
      previous=$(gh api \
        "repos/$GITHUB_REPOSITORY/actions/workflows/ci.yml/runs?event=pull_request&head_sha=$BEFORE&per_page=1" \
        --jq '.workflow_runs[0] | [.head_sha, .display_title, .conclusion] | @tsv') || return 1
      [ "$previous" = "$(printf '%s\tCI PR %s base %s\tsuccess' "$BEFORE" "$PR_NUMBER" "$PR_BASE")" ]
      ;;
    *) return 1 ;;
  esac
}

if records_only; then
  echo records
else
  echo full
fi
