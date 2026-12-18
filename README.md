# Cooking challenge

Choose the courses, pick the ingredients, and send a friend an immutable cooking challenge. No accounts. The four languages are English, German, French and Italian.

**Public launch is still on hold.** The legal text is a draft and the reporting address is a placeholder. See [TODO.md](TODO.md) before changing deployment protection or sharing a hosted link.

## Run locally

Install Docker with Compose v2.24+ (OrbStack works). No local Node, database, browser install or hosted credentials are required.

```sh
docker compose up --build
```

Open [localhost:3000](http://localhost:3000). Startup waits for PostgreSQL, applies migrations and seeds the catalogue. Source, test, translation and catalogue directories are mounted; rebuild after changing the toolchain or root configuration. `docker compose down` stops the stack without deleting data.

Try a course named “Garden starter”. Pick a tomato, add a custom ingredient, change language and create the challenge. Copy the link and open it in another tab. The recipient sees a read-only menu; **Start from this challenge** makes an editable copy. Use fictional examples.

Run [Storybook](http://localhost:6006) independently with `docker compose up --build storybook`. Open the [prototype gallery](prototypes/cooking-challenge/index.html) directly from disk. The [eight HTML design references](docs/design/) are standalone files, not app pages.

## Test

```sh
./check
```

This is also the GitHub Actions command. It runs formatting, lint, type checking, all test suites, the production Next.js build and the static Storybook build. The first run downloads Node dependencies and Chromium; Docker caches those layers. No test connects to the development or hosted databases.

For a shorter feedback loop use `./check unit`, `./check browser` or `./check e2e`. See [testing](docs/testing.md) for every suite, focused runs, screenshots and Playwright UI.

## Project guide

- [Product and architecture](docs/architecture.md): behavior, design, data flow and tradeoffs.
- [Development and deployment](docs/operations.md): dependencies, databases, Vercel, CI and rollback.
- [Privacy and legal decisions](docs/privacy.md): cookies, processing, the public notice and original research.
- [Evidence and retesting](docs/privacy-evidence.md), [requests and retention](docs/privacy-requests.md), [operator procedures](docs/privacy-operations.md).
- [Open work](TODO.md): launch requirements and engineering follow-up.
