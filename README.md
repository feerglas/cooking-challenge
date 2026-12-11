# dev-agents

A local workspace for building software with AI agents, with the human user as Product Owner.

So far it contains one thing: a project board (Backlog.md) running in a Docker container. No AI agents are installed yet.

## Daily use

Prerequisite: Docker is running (this machine uses OrbStack). Run all commands in this folder.

| What | How |
|---|---|
| Start the board | `docker compose up -d` |
| Open the board | <http://localhost:6420> |
| Stop the board | `docker compose down` |
| Check whether it is running | `docker compose ps` |
| Read its log | `docker compose logs backlog` |

The board does not start by itself. After a reboot or a Docker restart, run `docker compose up -d` again.

### Command line

The `backlog` command exists only inside the container. While the board is running, put `docker compose exec backlog` in front of it:

```bash
docker compose exec backlog backlog task list --plain
docker compose exec backlog backlog task create "My ticket" --draft
docker compose exec backlog backlog --help
```

If the board is stopped, use `docker compose run --rm backlog` as the prefix instead.

## How it is set up

- **Ticket system:** Backlog.md 1.57.4, an open source tool that stores every ticket as a Markdown file and shows them on a board in the browser.
- **Container:** `compose.yaml` defines one service, `backlog`. Its image is built from `docker/backlog/Dockerfile` (Node 22 plus Backlog.md) and is named `dev-agents-backlog:1.57.4`.
- **Files:** this whole folder is mounted into the container at `/workspace`. The container reads and writes the same files you see here; nothing is stored only inside the container.
- **Network:** the board is published on `127.0.0.1:6420`, so only this computer can reach it. Keep it that way: the board has no login.
- **Git:** not used. There is no git repository here, the image contains no git, and Backlog.md runs in filesystem-only mode (`filesystem_only: true`, `auto_commit: false`, `remote_operations: false` in `backlog/config.yml`). Nothing is committed or pushed.

## Where things are stored

| Path | Contents |
|---|---|
| `backlog/config.yml` | Board settings: columns, port, Definition of Done checklist |
| `backlog/docs/` | Documents, including the two quality gates below |
| `backlog/` (other subfolders) | Tickets, drafts, decisions and milestones as `.md` files, managed by Backlog.md |
| `AGENTS.md` | Instructions that AI agents read at the start of a session |
| `compose.yaml` | Container definition |
| `docker/backlog/Dockerfile` | Image definition |

Change tickets, decisions and milestones through the board or the `backlog` command, not by editing their files by hand; that keeps IDs and links consistent. Plain Markdown files added by hand under `backlog/docs/`, such as the two quality gate documents, can be edited directly.

## Quality gates

The board has three columns: To Do, In Progress and Done.

| Move | Gate | Defined in |
|---|---|---|
| To Do → In Progress | Definition of Ready | `backlog/docs/definition-of-ready.md` |
| In Progress → Done | Definition of Done | `backlog/docs/definition-of-done.md` |

The Definition of Done items are also listed under `definition_of_done` in `backlog/config.yml`, which adds them as a checklist to every new ticket. Change both places together.

No technical block is configured for these gates. They are rules: `AGENTS.md` tells agents to follow them, and the Product Owner has the final say on both.

## Not set up yet

- AI agents and their container
- Sprints (planned as Backlog.md milestones)
- Guidelines for testing and coding style
- Git

## Removing everything

```bash
docker compose down
docker image rm dev-agents-backlog:1.57.4
```

Then delete this folder. Deleting the folder deletes all tickets and documents.
