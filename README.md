# dev-agents

The workspace for building **cooking-challenge** with AI agents, with you as Product Owner. It has two parts:

- a **project board** (Backlog.md) running in a Docker container, and
- an **AI agent** (opencode) running in a Docker Sandbox, which is a small virtual machine of its own.

Both work on the files in this folder. The product itself is described in the product brief, `doc-3` on the board.

## Documentation

| Document | What it covers |
|---|---|
| [Workflow](docs/workflow.md) | How a wish becomes working software, and what you do at each step |
| [Quality gates](docs/quality-gates.md) | The board's columns and what a ticket must meet to move on |
| [Team](docs/team.md) | The developer and the four roles: who writes and who reviews what |
| [Setup](docs/setup.md) | How the board and the sandbox are built, the models, where things are stored, and how to rebuild or remove everything |

## Daily use

Run all commands in this folder.

### Board

Prerequisite: Docker is running (this machine uses OrbStack).

| What | How |
|---|---|
| Start the board | `docker compose up -d` |
| Open the board | <http://localhost:6420> |
| Stop the board | `docker compose down` |
| Check whether it is running | `docker compose ps` |
| Read its log | `docker compose logs backlog` |

The board does not start by itself. After a reboot or a Docker restart, run `docker compose up -d` again.

### Agent

| What | How |
|---|---|
| Talk to the agent | `sbx run --name cooking-challenge` |
| Give it one task without the chat window | `sbx exec cooking-challenge opencode run --auto "your task"` |
| Ask one role directly | `sbx exec cooking-challenge opencode run --auto --agent security "Review TASK-5"` |
| Open a shell inside the sandbox | `sbx exec -it cooking-challenge bash` |
| List sandboxes | `sbx ls` |
| Stop the sandbox | `sbx stop cooking-challenge` |
| See what it tried to reach on the network | `sbx policy log` |

`sbx run` opens opencode's chat window in the terminal. `--auto` lets the agent run commands without asking each time; it can only touch this folder and the inside of its sandbox.

### Backlog command line

The `backlog` command is not installed on this Mac. Use it through the board container or the sandbox:

```bash
docker compose exec backlog backlog task list --plain
sbx exec cooking-challenge backlog task list --plain
```

If the board is stopped, use `docker compose run --rm backlog` as the prefix instead of `docker compose exec backlog`.
