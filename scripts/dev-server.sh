#!/bin/sh
# Starts a development server in whichever environment calls it (TASK-7).
#
# `npm run dev` and `npm run storybook` both route through this script. The
# dev Compose service marks everything it runs with DEV_CONTAINER (see
# compose.yaml), so:
#
#   - inside that container the marker is set and the bare server command
#     runs directly, unchanged for `docker compose exec dev npm run ...`;
#   - anywhere else — the repository root on the host, say — the command
#     runs in a one-off dev container with its port published, because the
#     host's Node is not trusted for application work (decision-2).
#
# Run inside the dev container through npm:
#   docker compose exec dev npm run dev
#   docker compose exec dev npm run storybook

set -eu

case "${1:-}" in
  dev)
    server="next dev"
    port=3000
    # next dev binds 0.0.0.0 by default; passing it keeps that explicit,
    # so the published port keeps reaching the server if the default moves.
    bind="-H 0.0.0.0"
    ;;
  storybook)
    server="storybook dev -p 6006"
    port=6006
    # Storybook binds localhost by default, which a published port cannot
    # reach inside the container.
    bind="--host 0.0.0.0"
    ;;
  *)
    echo "usage: npm run dev | npm run storybook" >&2
    exit 2
    ;;
esac
name="$1"
shift

if [ "${DEV_CONTAINER:-}" = "1" ]; then
  # The create screen reads the catalogue from the development database.
  # Apply the committed migrations and upsert the shipped catalogue
  # before Next starts. The seed never deletes creator-typed ingredients.
  # A failure here must not leave the server up with an empty catalogue.
  # Storybook does not use the database.
  if [ "$name" = "dev" ]; then
    sh scripts/dev-tasks.sh db:migrate
    sh scripts/dev-tasks.sh db:seed
  fi
  exec $server "$@"
fi

# Anywhere else: for the app, start the development database and wait
# until it is healthy, then run the server in a one-off dev container
# with its port published. The container repeats the migrate and seed
# above. Storybook does not start the database.
if [ "$name" = "dev" ]; then
  docker compose up -d --wait db
fi
exec docker compose run --rm -p "${port}:${port}" dev npm run "$name" -- $bind "$@"
