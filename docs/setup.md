# Setup

How the board, the dev container and the agent sandbox are built. For starting and stopping them, see the [README](../README.md).

## Board

- **Ticket system:** Backlog.md 1.57.4, an open source tool that stores every ticket as a Markdown file and shows them on a board in the browser.
- **Container:** `compose.yaml` defines two services. `backlog` is the board: its image is built from `docker/backlog/Dockerfile` (Node 22 plus Backlog.md) and is named `dev-agents-backlog:1.57.4`. That Node 22 belongs to the board only. `dev` is the development container from decision-2: its image is built from `Dockerfile.dev`, and the Node it runs is pinned by `.nvmrc`.
- **Files:** this whole folder is mounted into the container at `/workspace`.
- **Network:** the board is published on `127.0.0.1:6420`, so only this computer can reach it. Keep it that way: the board has no login.
- **Git:** the board never commits. The image contains no git, and Backlog.md runs in filesystem-only mode (`filesystem_only: true`, `auto_commit: false`, `remote_operations: false` in `backlog/config.yml`).

## Agent sandbox

- **Tool:** Docker Sandboxes (`sbx` 0.56.0, installed with Homebrew). It needs a Docker account; sign in with `sbx login`.
- **Sandbox:** named `cooking-challenge`, limited to 4 CPUs and 8 GB of memory. It contains opencode 2.5.0, git, its own Docker, and Backlog.md 1.57.4. It has no Node.js or npm: the application's Node runs in the `dev` container that decision-2 defines, not in the sandbox.
- **Files:** this folder is shared with the sandbox at the same path, read-write. The agent cannot see anything else on this Mac.
- **Network:** closed by default. The "balanced" policy allows common development services; `opencode.ai` is additionally allowed for this sandbox only, because the models are served from there.
- **Models:** paid for by an OpenCode Go subscription that the sandbox is signed in to. `opencode.json` sets the default, `opencode-go/glm-5.3`, used by the developer, `architect` and `ux`; it has the largest allowance on the plan. `reviewer` and `security` use `opencode-go/kimi-k3.1-pro` at the effort setting `high` instead of its default `max`, set by the `model:` line in their role files (`#high` at its end), so that code is checked by a different and stronger model than the one that wrote it. If OpenCode ever removes a model named in one of these places, the agent or role that uses it stops with an error until another model is entered there. After changing `opencode.json`, run `sbx exec cooking-challenge opencode reload`, or the old model stays in use. All models share one allowance with a 5-hour, a weekly and a monthly limit; the OpenCode console shows what is used. When a limit is reached, the free models still work: `sbx exec cooking-challenge opencode models` lists them, and `-m <model>` selects one for a run.
- **Git identity:** commits made inside the sandbox are authored as "opencode agent (sandbox)", so they can be told apart from yours.

## Recreating the sandbox

Removing the sandbox (`sbx rm`) deletes everything installed inside it, but not the files in this folder. To build it again:

```bash
sbx create --name cooking-challenge --memory 8g --cpus 4 opencode .
sbx policy allow network opencode.ai:443 --sandbox cooking-challenge
sbx exec cooking-challenge bash -lc 'curl -fsSL -o /tmp/backlog https://github.com/MrLesk/Backlog.md/releases/download/v1.57.4/backlog-bun-linux-arm64 && sudo install -m 0755 /tmp/backlog /usr/local/bin/backlog && rm /tmp/backlog'
sbx exec cooking-challenge bash -lc 'git config --global user.name "opencode agent (sandbox)" && git config --global user.email "agent@cooking-challenge.invalid"'
```

The Backlog.md binary downloaded on 11 December 2026 had the SHA-256 checksum `d86cccf5728ca4b7beb25e9127a9cd316087a0bf62700f38ed2fc1203f4bb110`.

On a new machine, run `sbx login` and `sbx policy init balanced` once before these commands.

A new sandbox is not signed in to the OpenCode Go subscription. Sign in again with `/connect` in the agent's chat window; until then only the free models work.

## Git

This folder is a local git repository on branch `main` with no remote, so nothing can be pushed. Tickets and documents are ordinary files and are committed like everything else. Adding a remote is what makes deployment to Vercel possible; that is DRAFT-3 and needs your approval first.

## Where things are stored

| Path                                                                              | Contents                                                                                                             |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `backlog/config.yml`                                                              | Board settings: columns, port, Definition of Done checklist                                                          |
| `backlog/docs/`                                                                   | Documents: Definition of Ready (`doc-1`), Definition of Done (`doc-2`), product brief (`doc-3`), viewports (`doc-4`) |
| `backlog/drafts/`                                                                 | Draft tickets that are still being refined                                                                           |
| `backlog/tasks/`                                                                  | Tickets on the board                                                                                                 |
| `backlog/decisions/`, `backlog/milestones/`, `backlog/archive/`                   | Decision records, milestones and archived records                                                                    |
| `README.md`, `docs/`                                                              | This documentation: daily use in the README; workflow, quality gates, team and setup in `docs/`                      |
| `AGENTS.md`                                                                       | Instructions that AI agents read at the start of a session                                                           |
| `.opencode/agents/`                                                               | The roles, one file each: what the role writes and checks, and what it may do                                        |
| `opencode.json`                                                                   | opencode settings for this project: the default model                                                                |
| `compose.yaml`, `docker/backlog/Dockerfile`, `Dockerfile.dev`, `.nvmrc`, `.npmrc` | Compose services and their images (the board and the dev container), the Node pin, and the dependency settle window  |

Change tickets, documents, decisions and milestones through the board or the `backlog` command, not by editing their files by hand; that keeps IDs and links consistent.

## Not set up yet

- **The ingredient catalogue.** The brief asks for a large set of ingredients grouped by category, and nothing supplies it yet. DRAFT-17, the seed, is blocked until you provide `data/ingredients.json`, with a stable slug per ingredient.
- **A git remote.** The folder is local-only, so nothing can be pushed or deployed until DRAFT-3.
- **Coding style and testing guidelines.** The Definition of Done fixes which checks must pass (lint, format, type check, tests, build) and `doc-4` fixes the viewports, but no style guide exists yet.

## Removing everything

```bash
docker compose down
docker image rm dev-agents-backlog:1.57.4
docker image rm dev-agents-dev:26.15.0
sbx rm --force cooking-challenge
brew uninstall docker/tap/sbx
```

Then delete this folder. Deleting the folder deletes all tickets, documents and the git history.
