# dev-agents

A local workspace for building the application **cooking-challenge** with AI agents, with the human user as Product Owner.

It has two parts:

- a **project board** (Backlog.md) running in a Docker container, and
- an **AI agent** (opencode) running in a Docker Sandbox, which is a small virtual machine of its own.

Both work on the files in this folder. The agent works as a developer and calls four specialist roles (see [Team](#team)). There is no application code yet.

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

## How it is set up

### Board

- **Ticket system:** Backlog.md 1.57.4, an open source tool that stores every ticket as a Markdown file and shows them on a board in the browser.
- **Container:** `compose.yaml` defines one service, `backlog`. Its image is built from `docker/backlog/Dockerfile` (Node 22 plus Backlog.md) and is named `dev-agents-backlog:1.57.4`.
- **Files:** this whole folder is mounted into the container at `/workspace`.
- **Network:** the board is published on `127.0.0.1:6420`, so only this computer can reach it. Keep it that way: the board has no login.
- **Git:** the board never commits. The image contains no git, and Backlog.md runs in filesystem-only mode (`filesystem_only: true`, `auto_commit: false`, `remote_operations: false` in `backlog/config.yml`).

### Agent sandbox

- **Tool:** Docker Sandboxes (`sbx` 0.56.0, installed with Homebrew). It needs a Docker account; sign in with `sbx login`.
- **Sandbox:** named `cooking-challenge`, limited to 4 CPUs and 8 GB of memory. It contains opencode 2.5.0, git, its own Docker, and Backlog.md 1.57.4.
- **Files:** this folder is shared with the sandbox at the same path, read-write. The agent cannot see anything else on this Mac.
- **Network:** closed by default. The "balanced" policy allows common development services; `opencode.ai` is additionally allowed for this sandbox only, because the models are served from there.
- **Models:** paid for by an OpenCode Go subscription that the sandbox is signed in to. `opencode.json` sets the default, `opencode-go/glm-5.3`, used by the developer, `architect` and `ux`; it has the largest allowance on the plan. `reviewer` and `security` use `opencode-go/kimi-k3.1-pro`, set by the `model:` line in their role files, so that code is checked by a different and stronger model than the one that wrote it. If OpenCode ever removes a model named in one of these places, the agent or role that uses it stops with an error until another model is entered there. After changing `opencode.json`, run `sbx exec cooking-challenge opencode reload`, or the old model stays in use. All models share one allowance with a 5-hour, a weekly and a monthly limit; the OpenCode console shows what is used. When a limit is reached, the free models still work: `sbx exec cooking-challenge opencode models` lists them, and `-m <model>` selects one for a run.
- **Git identity:** commits made inside the sandbox are authored as "opencode agent (sandbox)", so they can be told apart from yours.

### Recreating the sandbox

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

### Git

This folder is a local git repository on branch `main` with no remote, so nothing can be pushed. Tickets and documents are ordinary files and are committed like everything else.

## Where things are stored

| Path | Contents |
|---|---|
| `backlog/config.yml` | Board settings: columns, port, Definition of Done checklist |
| `backlog/docs/` | Documents: Definition of Ready (`doc-1`), Definition of Done (`doc-2`), product brief (`doc-3`), viewports (`doc-4`) |
| `backlog/drafts/` | Draft tickets that are still being refined |
| `backlog/tasks/` | Tickets on the board |
| `backlog/decisions/`, `backlog/milestones/`, `backlog/archive/` | Decision records, milestones and archived records |
| `AGENTS.md` | Instructions that AI agents read at the start of a session |
| `.opencode/agents/` | The roles, one file each: what the role writes and checks, and what it may do |
| `opencode.json` | opencode settings for this project: the default model |
| `compose.yaml`, `docker/backlog/Dockerfile` | Board container and image definition |

Change tickets, documents, decisions and milestones through the board or the `backlog` command, not by editing their files by hand; that keeps IDs and links consistent.

## Workflow

How a wish becomes working software:

1. **You ask.** Tell the agent what you want: a feature, an improvement or a fix. It asks back if something is unclear.
2. **The agent writes a draft ticket.** The description and the acceptance criteria are the specification. Where needed, `ux` adds a design and `architect` adds an architecture proposal, and the draft is reviewed. The agent then tells you it is ready and lists the questions that are still open for you.
3. **You accept.** Read the draft on the board under Drafts. If it is right, press **Promote to Task**; it moves to To Do. That also accepts the design and the proposals linked from it. If it is not right, edit it or tell the agent what to change.
4. **The agent builds.** Nothing starts by itself when you promote a draft: tell the agent "work on the next ticket", or name one. It takes one ticket per session, moves it to In Progress, builds it, gets it reviewed by the roles and commits the result to the local git repository.
5. **You accept the result.** The agent moves the finished ticket to In Review and tells you. Read its final summary and the review comments, then tick the last Definition of Done item and move the ticket to Done. If it is not right, tell the agent what to change.

The agent never changes code without a ticket, never promotes a draft and never moves a ticket to Done.

## Quality gates

The board has four columns: To Do, In Progress, In Review and Done. Work flows through them one ticket at a time; there are no sprints. To Do holds the tickets you have accepted, and In Review holds the finished ones that wait for you.

New tickets start as drafts. The Product Owner approves a ticket by promoting its draft to To Do on the board.

| Move | Gate | Read it with |
|---|---|---|
| To Do → In Progress | Definition of Ready | `backlog doc view doc-1 --plain` |
| In Progress → In Review | Definition of Done, every item except the last | `backlog doc view doc-2 --plain` |
| In Review → Done | Your acceptance, the last item of the Definition of Done | |

Both are also on the board under Docs. The Definition of Done items are listed a second time under `definition_of_done` in `backlog/config.yml`, which adds them as a checklist to every new ticket. Change both places together.

No technical block is configured for these gates. They are rules: `AGENTS.md` tells agents to follow them, and the Product Owner has the final say on both.

## Team

The agent you talk to is the **developer**: it writes tickets and code. It works with four **roles**, each defined by one file in `.opencode/agents/`. Whoever writes something never reviews it, and you approve at the end.

| What | Written by | Reviewed by | Approved by you |
|---|---|---|---|
| Ticket | developer, from what you tell it | `architect` | By promoting the draft to To Do |
| Design of a screen or flow | `ux` | a new `ux` session | Together with the draft that links it |
| Architecture proposal (decision record) | `architect` | a new `architect` session | Together with the draft that links it, or by telling the agent |
| Code | developer | `reviewer` always; `ux` when a user sees the change; `security` when it touches input, share links, secrets, headers, the database or dependencies | By accepting the ticket as Done |

A role that reviews its own kind of work does so in a new session. That session knows nothing of the one that wrote the text and is asked only to find faults, which is what makes the review independent.

How a review runs:

1. The developer calls a role and passes it the job and the ticket ID. The role reads the ticket, the documents and the change itself.
2. The role writes one comment on the ticket. It starts with `Verdict: pass` or `Verdict: changes needed`, followed by numbered findings marked `[blocker]` or `[suggestion]`.
3. The developer answers every finding in a comment on the same ticket: fixed, or not fixed and why.
4. After "changes needed", the role reviews once more. What is still disputed after that comes to you.

So the ticket's comments are the conversation, and you can read all of it on the board. Designs are documents titled "Design: ...", one per screen or flow, and are listed on the board under Documents. Designs and proposals end with open questions for you; the developer lists them when it tells you a draft is ready.

What holds this in place:

- **Enforced by opencode:** a role has no tool for writing files and cannot call other agents. Its shell runs only `backlog` and read-only `git` commands; `reviewer` may also run the tests, lint, type check and build. So a role can change tickets, documents and decisions through the `backlog` command, but never code.
- **Rules in `AGENTS.md`:** who writes and who reviews what, in which order, and that a review is repeated at most once. The limit keeps the cost down, because every call of a role is a full extra agent session. Taking one interface draft through design and reviews took about ten minutes in a trial.

The `ux` role cannot look at a rendered screen. Its design is a written description, and it names the Storybook story you should open when only eyes can settle a finding.

To change what a role does, edit its file. To add a role, add a file next to the others and a line to the Team section of `AGENTS.md`. Start a new agent session afterwards so the change is loaded.

## Decided, not yet built

The technology stack is settled in `decision-1`: Next.js with Postgres and Storybook, deployed to Vercel. Nothing is scaffolded yet, so `compose.yaml` still starts only the board and the folder still holds no application code.

## Not set up yet

- Node.js in the agent sandbox. The chosen stack needs it, and on 13 December 2026 the sandbox had neither `node` nor `npm`, so the developer cannot scaffold the application and `reviewer` cannot run the checks until it is installed.
- Guidelines for testing and coding style that follow from the chosen stack

## Removing everything

```bash
docker compose down
docker image rm dev-agents-backlog:1.57.4
sbx rm --force cooking-challenge
brew uninstall docker/tap/sbx
```

Then delete this folder. Deleting the folder deletes all tickets, documents and the git history.
