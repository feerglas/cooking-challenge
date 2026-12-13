# dev-agents

The workspace for building **cooking-challenge** with AI agents, with you as Product Owner. It holds the project board, the agent sandbox, and the product's tickets, documents and decisions. No application code exists yet.

## What we are building

One person sets a cooking challenge for another: they choose the ingredients each course must be cooked with, finish the challenge and send a link. The recipient opens the link and cooks those courses with exactly those ingredients.

The source of truth is the product brief, `doc-3`:

```bash
backlog doc view doc-3 --plain
```

The rules behind every ticket:

- **A web application, phone first.** The layout starts at the smallest phone and must look intentional and stay usable at every viewport in `doc-4`, from 360 × 800 to 1536 × 960, not only on a phone.
- **English, German, French and Italian** from the start. The user picks a language; a bare visit starts in English.
- **No accounts.** Anyone can create a challenge and share the link without signing in.
- **1 to 10 courses**, each with **1 to 5 ingredients**, picked from a catalogue shipped with the application or added by hand. The same ingredient may be used in more than one course.
- **The link freezes the challenge.** Once it is sent, nothing can change, so the recipient always sees what the creator sent.
- **Anyone with the link can open it, and it never expires.** The link is the only secret: the application has no accounts and stores no readable IP address.

The stack is decided in `decision-1`: Next.js 15 with React 19, Tailwind CSS 4 and TypeScript; PostgreSQL with Drizzle (Neon in Preview and Production, a container locally); Storybook for interface components; Vercel for hosting. The development toolchain is proposed in `decision-2`: Node 26.15.0 pinned in `.nvmrc`, a `dev` container that reads it through `asdf`, and a three-day settle window for npm packages.

## The workspace

It has two parts:

- a **project board** (Backlog.md) running in a Docker container, and
- an **AI agent** (opencode) running in a Docker Sandbox, which is a small virtual machine of its own.

Both work on the files in this folder. The agent works as a developer and calls four specialist roles (see [Team](#team)). It never changes code without a ticket that is In Progress.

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
- **Container:** `compose.yaml` defines one service, `backlog`. Its image is built from `docker/backlog/Dockerfile` (Node 22 plus Backlog.md) and is named `dev-agents-backlog:1.57.4`. That Node 22 belongs to the board only; the application's Node is the one decision-2 pins.
- **Files:** this whole folder is mounted into the container at `/workspace`.
- **Network:** the board is published on `127.0.0.1:6420`, so only this computer can reach it. Keep it that way: the board has no login.
- **Git:** the board never commits. The image contains no git, and Backlog.md runs in filesystem-only mode (`filesystem_only: true`, `auto_commit: false`, `remote_operations: false` in `backlog/config.yml`).

### Agent sandbox

- **Tool:** Docker Sandboxes (`sbx` 0.56.0, installed with Homebrew). It needs a Docker account; sign in with `sbx login`.
- **Sandbox:** named `cooking-challenge`, limited to 4 CPUs and 8 GB of memory. It contains opencode 2.5.0, git, its own Docker, and Backlog.md 1.57.4. It has no Node.js or npm: the application's Node runs in the `dev` container that decision-2 proposes, not in the sandbox.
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

This folder is a local git repository on branch `main` with no remote, so nothing can be pushed. Tickets and documents are ordinary files and are committed like everything else. Adding a remote is what makes deployment to Vercel possible; that is DRAFT-3 and needs your approval first.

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
2. **The agent writes a draft ticket.** The description and the acceptance criteria are the specification. Where the ticket changes something a user sees, `ux` writes the design and a second `ux` session reviews it. Where it needs an architecture decision, `architect` writes the proposal and a second `architect` session reviews it. `architect` then reviews the draft. The agent tells you it is ready and lists the questions that are still open for you. It prepares only the next drafts in this depth, so that at most three wait for you at a time; later work stays an outline, a draft labelled `outline` that is not ready to promote.
3. **You accept.** Read the draft on the board under Drafts. If it is right, press **Promote to Task**; it moves to To Do. That also accepts the design and the proposals linked from it. If it is not right, edit it or tell the agent what to change.
4. **The agent builds.** Nothing starts by itself when you promote a draft: tell the agent "work on the next ticket", or name one. It takes one ticket per session, checks it against the Definition of Ready, moves it to In Progress, builds it, gets the reviews the Definition of Done requires, and commits the result to the local git repository with the ticket ID in the message.
5. **You accept the result.** The agent moves the finished ticket to In Review and tells you. Its final summary says what changed, which test proves each acceptance criterion, and how to try the result. Try it as described, read the review comments, then move the ticket to Done. That move is your acceptance, the last item of the Definition of Done. If it is not right, tell the agent what to change.

The agent never changes code without a ticket, never promotes a draft, and never moves a ticket to Done. It also never weakens or removes a test to get a pass; if a test or an acceptance criterion looks wrong, it stops and asks you.

**Small changes.** A fix or a wording change that adds no screen, component, dependency, stored data or decision gets a draft labelled `small`. It skips the design and the review of the draft, and after building only `reviewer` checks it. You still promote it and accept the result.

**Retrospective.** About every five tickets, or after you had to send one back, tell the agent "run a retrospective". It reads the review findings and the `Lesson:` comments it left on tickets that needed a second review round, and writes one draft labelled `process` that proposes changes to the rules. Nothing changes until you promote that draft.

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

The agent you talk to is the **developer**: it writes tickets and code. It works with four **roles**, each defined by one file in `.opencode/agents/`. No role can change code. Whoever writes something never reviews it, and you approve at the end.

| What | Written by | Reviewed by | Approved by you |
|---|---|---|---|
| Ticket | developer, from what you tell it | `architect`; nobody for a `small` ticket | By promoting the draft to To Do |
| Design of a screen or flow | `ux` | a new `ux` session | Together with the draft that links it |
| Architecture proposal (decision record) | `architect` | a new `architect` session | Together with the draft that links it, or by telling the agent |
| Code | developer | `reviewer` always; `ux` when a user sees the change; `security` when it touches input, share links, secrets, headers, the database or dependencies; `reviewer` only for a `small` ticket | By accepting the ticket as Done |

A role that reviews its own kind of work does so in a new session. That session knows nothing of the one that wrote the text and is asked only to find faults, which is what makes the review independent.

A decision record stays **proposed** until you accept it, either by promoting a draft that links it or by saying so. Only then does it become **accepted**, and work may rely on it.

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

## Where the project stands

The stack is settled: `decision-1` is accepted. The toolchain in `decision-2` is still **proposed**, so it waits for your acceptance; DRAFT-2 implements it and is blocked until then.

Nothing is scaffolded yet. `compose.yaml` still starts only the board, the folder holds no application code, and there is no git remote, so nothing can be deployed. Seventeen drafts are queued on the board, covering the whole build from the design proposal to the documentation. The board is the source of truth for what each one contains; the table shows the promotion order:

| Order | Draft | What it delivers |
|---|---|---|
| 1 | DRAFT-1 | The UX design proposal for both flows, which every interface ticket builds from |
| 2 | DRAFT-2 | The `.nvmrc` pin, the `dev` container, and `scripts/install-deps.sh` with the settle window |
| 3 | DRAFT-5 | The Next.js scaffold, locales and the lint, format, type-check and test scripts |
| 4 | DRAFT-6 | Storybook with the viewport presets and the locale decorator |
| 5 | DRAFT-3 | The hosted git remote and the two Vercel projects |
| 6 | DRAFT-11 | Lint, format, type and test checks in CI |
| 7 | DRAFT-4 | The local and hosted Postgres, the `db` service and `.env.example` |
| 8 | DRAFT-7 | The database schema, migrations and data-access module |
| 9 | DRAFT-17 | The ingredient catalogue seed (blocked on the catalogue file) |
| 10 | DRAFT-8 | Button and IngredientChip, with stories |
| 11 | DRAFT-12 | CourseCard and IngredientPicker, with stories |
| 12 | DRAFT-13 | LocaleSwitcher and ShareLinkPanel, with stories |
| 13 | DRAFT-9 | The creator flow |
| 14 | DRAFT-14 | The origin check and the rate limiter |
| 15 | DRAFT-10 | The share link and the read-only challenge view |
| 16 | DRAFT-15 | The Playwright create-and-share test in CI |
| 17 | DRAFT-16 | README and AGENTS.md brought up to date with the stack |

The component and page drafts wait for the design proposal, and each interface draft still gets its own design before it is ready for you. The agent says which ones are ready as they are finished; nothing is promoted without you.

## Not set up yet

- **Node.js for the application.** Neither the repository nor the sandbox has it. decision-2 proposes a `dev` container that reads `.nvmrc` through `asdf`, so application commands run on 26.15.0 regardless of the host, instead of installing Node in the sandbox. Until DRAFT-2 lands, no application command can run.
- **The ingredient catalogue.** The brief asks for a large set of ingredients grouped by category, and nothing supplies it yet. DRAFT-17, the seed, is blocked until you provide `data/ingredients.json`, with a stable slug per ingredient.
- **A git remote.** The folder is local-only, so nothing can be pushed or deployed until DRAFT-3.
- **Coding style and testing guidelines.** The Definition of Done fixes which checks must pass (lint, format, type check, tests, build) and `doc-4` fixes the viewports, but no style guide exists yet.

## Removing everything

```bash
docker compose down
docker image rm dev-agents-backlog:1.57.4
sbx rm --force cooking-challenge
brew uninstall docker/tap/sbx
```

Then delete this folder. Deleting the folder deletes all tickets, documents and the git history.
