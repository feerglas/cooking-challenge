---
updated_date: '2026-12-13T18:10:26Z'
id: decision-2
title: 'Development toolchain: Node 26.15.0, asdf, npm settle window'
date: '2026-12-13T07:44:27Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-1 named Node.js 22 and stated that no application container would exist. Both are now wrong, and nothing in the repository installs a dependency yet, so this is the cheapest moment to fix the rules before the first `package.json` is committed.

On 13 December 2026 the Product Owner asked for:

- Node and npm actually installed, with a `.nvmrc` pinning the version.
- A container that always uses that version instead of whatever the host happens to have, through `asdf` or `nvm`.
- Node LTS 26.15.0 as the pinned version.
- A three-day settle period for npm packages: only versions published more than three days ago may be installed, so a compromised or broken release cannot reach the build on the day it ships.

The Definition of Done also requires a format check, and no ticket had created one.

On 13 December 2026, while TASK-3 implemented this record, the Product Owner instructed a change of mechanism: npm itself now ships a native `min-release-age` setting (verified live on npm 11.21.3, the npm bundled with Node 26.15.0), so the settle window is one line in the repository's committed `.npmrc` rather than a wrapper script that computes a cutoff and verifies the tree afterwards. That supersedes the `scripts/install-deps.sh` + `npm ci --before` mechanism and the post-install registry verification this record specified before its amendment quoted as it stood in the review comments on TASK-3; everything else in this record stands.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
The repository pins the Node version once, and every place that runs Node reads that pin. The settle window is one line of npm's own configuration, committed with the repository.

### Decision points

| Decision point | Choice | Reason |
| --- | --- | --- |
| Node version | `.nvmrc` containing `26.15.0`, Node LTS. `engines.node` in `package.json` repeats it so npm and Vercel refuse a different major. | One file is the source of truth; editors, `nvm` and `asdf` all read `.nvmrc`, and the Product Owner chose this version. |
| Version manager | `asdf` in the development container, with `legacy_version_file = yes` so it reads `.nvmrc` rather than a second `.tool-versions` file. On the host, whichever of `nvm` or `asdf` the Product Owner uses reads the same `.nvmrc`. | Two files listing a version drift apart; `asdf` reading the existing `.nvmrc` keeps a single pin while still working in a container. |
| Development container | A `Dockerfile.dev` based on `debian:bookworm-slim`, installing `asdf` and the Node `asdf` plugin, then installing the version from `.nvmrc`; a `dev` service in Compose mounts the repository and stays running. Production remains Vercel, so this container is for development only. | Node installed inside the image is the only way to guarantee the pinned version regardless of the host; production needs no container. |
| Package settle window | Three days, as `min-release-age=3` in the repository's committed `.npmrc`. npm enforces it wherever that file applies: the dev container, CI and the Vercel build. There is no wrapper script; adding or updating a dependency runs `npm install` under the same config, and `min-release-age-exclude` is the deliberate, visible escape hatch. | npm's own setting does the enforcing at resolution time; one committed line beats a wrapper that recomputes dates and re-checks the tree. Instructed by the Product Owner on 13 December 2026, superseding the earlier `--before` mechanism. |
| Format check | Prettier, with `npm run format` (rewrite) and `npm run format:check` (fail), and `format:check` in CI. | The Definition of Done requires a format check and no ticket provided one. |

### What this means in practice

- `node -v` inside the development container prints `v26.15.0`, and a host running another version is not trusted for installs or builds.
- A dependency resolves to the newest version published more than three days ago; a resolution with nothing settled fails with `ETARGET` instead of taking something newer.
- The board container keeps its own Node 22, which has nothing to do with the application and is not changed by this record.
- `npm ci` trusts the lockfile and does not re-check publish ages, so the guarantee for lockfile installs is that the lockfile was created under the window; a lockfile with entries younger than three days is rejected at review.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
### Trade-offs accepted

- **Security fixes wait.** A patched release is unusable for three days, which is the price of not taking a bad release on the day it lands. Accepted: three days is short enough to be bearable and long enough to catch the usual compromised-package window. An override is `min-release-age-exclude` for one package, or editing `.npmrc` once, and must be a deliberate, recorded act rather than a habit.
- **The window pins more than intended.** It applies to the whole tree, so a package whose entire history is younger than the window cannot be installed at all. That surfaces as a failed resolution (`ETARGET`), which is loud and correct, but it can block an urgent dependency until it ages.
- **The window binds the honest contributor.** A project `.npmrc` is outranked by command-line, environment and user configuration, and nothing stops a contributor from working around it, exactly as nothing stopped a bare `npm install` before. Review keeps checking lockfile changes; the window governs their creation.
- **A development container is a second environment.** It needs its own build and rebuild time, and it duplicates what a host install does. Accepted because the Product Owner asked for a guaranteed version, and because production is a different environment anyway.
- **The lockfile is the enforcement point.** `npm ci` and no-op installs do not re-check publish ages against the window (verified live on npm 11.21.3); they trust the lockfile. The lockfile is created under the window, so its discipline carries the guarantee to CI and Vercel.

### Follow-up work this makes necessary

- Add `.nvmrc`, `Dockerfile.dev` with asdf, the `dev` Compose service, and the `min-release-age=3` line in `.npmrc`, with a small test asserting both pins.
- Add Prettier and the two format scripts to the scaffold ticket, and run `format:check` in CI.
- Amend decision-1's versions table and its statement that no application container exists.
- Document the pin, the dev container, the window and the npm commands in README.

### Open risks

- **Three days is a judgement, not a measurement.** If a critical advisory lands, the window can delay the fix; the Product Owner can exempt one package through `min-release-age-exclude` with the reason recorded on the ticket.
- **The window applies at resolution, not to lockfile installs.** Verified on npm 11.21.3: `npm ci` trusts the lockfile, so a lockfile produced outside the window installs silently. Lockfile review is the guard, as it already was.
- **asdf inside the image adds a layer of indirection.** A broken plugin download breaks the container build; the Node version in the image can then drift from `.nvmrc` without anyone noticing, so the container prints `node -v` on start and the build fails if the shim disagrees with `.nvmrc`.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. **`nvm` inside the container.** Rejected: `nvm` is a shell function that has to be sourced in every non-interactive shell, which is fragile in Docker and in CI; `asdf` is an executable on `PATH`.
2. **A `node:26` base image without a version manager.** Rejected: the image tag tracks the major, not the exact patch, so the container could run a patch the host and CI do not.
3. **A `.tool-versions` file beside `.nvmrc`.** Rejected: two pins drift; `asdf` can read `.nvmrc`.
4. **`pnpm` or `yarn` with a native minimum-release-age setting.** Rejected: it would satisfy the settle window more directly, but the stack is written around npm and `package-lock.json`, and switching package managers to save one small script was not worth the churn when this was written. npm has since gained its own `min-release-age` setting, which the window now uses; this alternative is moot.
5. **No container: rely on `.nvmrc` and discipline.** Rejected: the Product Owner explicitly asked for a container that enforces the version rather than trusting the host.
6. **No settle window, rely on lockfile review.** Rejected: a lockfile only freezes what is already there; the risk is exactly the new release that nobody has reviewed.
<!-- SECTION:ALTERNATIVES:END -->

