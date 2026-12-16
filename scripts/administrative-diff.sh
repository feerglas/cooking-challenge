#!/bin/sh
# Shared by pre-push and CI. git diff returns 0 for records only (or no
# net change), 1 for delivery changes, and >1 for an indeterminate diff.
# Keep configuration, agent instructions, mockups and unknown paths on full CI.
set -eu
exec git diff --quiet --no-renames --ignore-submodules=none "$1" "$2" -- . \
  ':(exclude,glob)backlog/**/*.md' \
  ':(exclude,glob)docs/**/*.md' \
  ':(exclude)README.md'
