# Tests

Run `./check` at the repository root. GitHub Actions calls the same file. One runner container executes the full sequence and stops on the first failure. Only Docker and a POSIX shell are needed on the host.

## Choose a suite

- `./check static` checks formatting, ESLint, generated Next route types and TypeScript.
- `./check infra` checks the build image, fonts, private and public workflows, startup, migration targeting, offline rendering and the public database boundary. The tests in `tests/infra/` stub external commands; the runner has no Docker socket.
- `./check unit` runs `tests/unit/` without PostgreSQL or a browser. For example, `./check unit tests/unit/challenges/token.test.ts`.
- `./check integration` runs `tests/integration/` serially against `test-db`. It applies migrations and exercises database constraints, transactions, rate limits, private role grants, deletion and restore. Only fictional records are used.
- `./check browser` runs `tests/browser/` in Chromium: Storybook component interactions and accessibility checks in four languages, plus the composed creator with controlled server responses. Projects have independent Vite caches. The reference viewports are 360×800, 390×844, 768×1024, 1280×800 and 1536×960.
- `./check e2e` builds the app against the separately migrated and seeded `e2e-db`. Playwright in `tests/e2e/` exercises the production server, link copying, language changes, privacy headers, notices, missing links, mobile layouts and local simulations of hosting settings. `./check e2e --project phone` narrows the run. These are **not** hosted deployment checks.
- `./check watch` opens Playwright UI at [127.0.0.1:9323](http://127.0.0.1:9323). Stop with Ctrl-C. This also publishes loopback port 9324 for the live browser.

`tests/setup/` contains the suite dispatcher, test fixtures and shared assertions. It is not a test suite. The full command also builds Storybook. Stories live beside browser tests and are discovered by `.storybook/main.ts`, not bundled into the application.

## Isolation and artifacts

The root [Dockerfile](../Dockerfile) installs the locked Node dependencies, Chromium and fonts. [Test Compose](../tests/infra/compose.yaml) builds a snapshot using `.dockerignore`; it never mounts the repository, `.env.local`, CLI login or development database. Each invocation uses a separate Compose project and removes its own containers, network and database volumes on exit. Nested Docker is not needed. A hard kill may leave a `cooking-check-…` project; identify it with `docker compose ls -a` before removing that project only.

`E2E_CAPTURE=1 ./check e2e` additionally mounts `test-results/` for local evidence. Treat reports as private and disposable. Never pass live links or real user input to these tests. For a static reference rather than a running app:

```sh
docker compose run --rm --no-deps --build -v "$PWD/.design-previews:/workspace/.design-previews" dev node scripts/render.mjs docs/design/create.html
```

The renderer allows only local HTML under `docs/design/`, disables JavaScript and networking and writes five PNGs to a new subdirectory.
