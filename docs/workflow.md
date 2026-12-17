# Workflow

How a wish becomes working software:

1. **You ask.** Tell the agent what you want: a feature, an improvement or a fix. It asks back if something is unclear.
2. **The agent writes a draft ticket.** The description and acceptance criteria are the specification. `ux` describes user-facing changes, then `ui-designer` provides a [visual design](#visual-design) when needed. If a new architecture decision is needed, `architect` writes the proposal and a second `architect` session reviews it. `architect` then reviews the draft and linked designs. A fresh `tech-lead` checks the whole delivery plan, including linked decisions. At most three prepared drafts wait for you. Later work stays an `outline`, not ready to promote.
3. **You accept.** Read the draft, open any linked mockups and settle outstanding questions. **Promote to Task** moves it to To Do and accepts its linked UX specification, visuals and proposals. If anything looks wrong, ask for a revision first.
4. **The agent builds.** Nothing starts by itself when you promote a draft: tell the agent "work on the next ticket", or name one. It takes one ticket per session, checks it against the [Definition of Ready](quality-gates.md), moves it to In Progress, builds it, gets the reviews the [team rules](team.md) require, and commits the result to one branch per ticket, pushed as one pull request with the ticket ID in the message, whose Vercel preview you can open.
5. **You accept the result.** The agent moves the finished ticket to In Review and tells you. Its final summary says what changed, which test proves each acceptance criterion, and how to try the result, linking the pull request and its preview. Try it as described, read the review comments, then move the ticket to Done. That move is your acceptance, the last item of the Definition of Done. The agent checks the [delivery gates](#delivery-gates) again before merging to main. If it is not right, tell the agent what to change.

The agent never changes code without a ticket, never promotes a draft, never merges a pull request before its ticket is Done, and never moves a ticket to Done. The exception is a Dependabot pull request: the developer may make the changes that pull request needs without a ticket, and may merge it without a ticket or Product Owner acceptance when the update is safe and checks pass. That merge deploys to Production. An unsafe or unfinished Dependabot pull request stays unmerged, with the reason recorded on it. The [delivery gates](#delivery-gates) still apply immediately before that merge. Before merging, the developer inspects the changes and versions, verifies every proposed version is past the three-day window in `.npmrc`, reads each dependency's upstream changelog and migration notes, runs the full checks, and records the review with changelog links on the pull request. The agent also never weakens or removes a test to get a pass; if a test or an acceptance criterion looks wrong, it stops and asks you.

**Reviews.** For drafts, proposals and built work, [the review loop](team.md#how-a-review-runs) continues until every blocker and suggestion is accounted for and verified by its originating role. Only you can decline or defer a suggestion. After three unsuccessful rounds by the same role in a phase, expect a question with the remaining findings and options. No handoff or merge while anything remains open. The developer batches fixes locally unless a remote check is needed.

**Small changes.** A fix or wording change with no new screen, component, dependency, stored data, decision, security review or required visual can take the `small` path. It skips design and draft review. The developer checks completeness at both gates; only `reviewer` reviews the result. You still promote and accept it.

**Retrospective.** About every five tickets, or after you had to send one back, tell the agent "run a retrospective". It reads the review findings and the `Lesson:` comments it left on tickets that needed a second review round, and writes one draft labelled `process` that proposes changes to the rules. Nothing changes until you promote that draft.

## Push policy

Commit for local history; push for a remote result. The developer, not a specialist, owns publication. Aim for **maximum two branch pushes per ticket** across all sessions. Do not trade away a check to meet the target.

1. **Preview.** Run local checks and resolve reviews first. Batch the implementation, tests and board records in one push for CI and the PO preview. If a review itself needs remote evidence, explain what cannot be checked locally first.
2. **Fixes if needed.** Batch actual changes that require a fresh remote result, such as a CI failure fix or a dependency, build or infrastructure change. Retry transient failures on the existing run. Before exceeding the target, explain the concrete need in chat, not in a new commit.
3. **Final sync if needed.** After the PO moves the ticket to Done, gather all acceptance, review and release records, including required lead evidence, **before** publishing them together. Recheck the exact remote revision, statuses and [delivery gates](#delivery-gates) before merging. Never publish a second update just to log success. If the scope or release evidence changes, stop and reassess the applicable gates.

Summaries, PR links, decisions, review comments, status changes, checkboxes, audit updates, lessons and successful run results are not independent reasons to push. Keep them on the local board and include them in the next relevant batch. If there is no delivery pending, leave them local and say so. Do not lose records on branch changes or mix unrelated work.

Before pushing, verify the [local guard](setup.md#git) is active. Inspect the full outgoing range against the remote tip, or the merge base with the remote's `main` for a new branch. The guard blocks record-only branch updates: Markdown under `backlog/` and `docs/`, plus `README.md`. Configuration, agent rules, mockup HTML and unknown files are not assumed harmless. A permitted diff still needs a reason.

The following are **single-command** `DELIVERY_PUSH` values, not persistent settings:

- `final-sync`: only the consolidated transition to Done on an existing `task-<number>-…` branch. Example: `DELIVERY_PUSH=final-sync git push origin HEAD`.
- `docs-deliverable`: the reviewed deliverable itself is a README or documentation change, not incidental bookkeeping.
- `po-request`: the PO explicitly asked to publish this revision, not merely to record a decision, approve work or change status. Use for a board-only deliverable only with that instruction.

Do not bypass the guard or use empty commits, dummy edits or CI-skip messages. A blocked push is a reason to batch, not permission to use an exception.

**What still runs.** GitHub Actions always starts on PRs and pushes to `main`. `Delivery scope` compares the entire proposed merge against the base, or the entire `main` push against its previous tip. Records alone skip `Checks` and `Seed hosted catalogue` at job level so [required checks aren't left pending](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks#handling-skipped-but-required-checks). For a records-only update on a code PR, this requires a successful [previous CI run](https://docs.github.com/en/rest/actions/workflow-runs#list-workflow-runs-for-a-workflow) for that exact prior head, PR and base. Missing proof means full CI. Report a skip as skipped, never as tests run. Vercel runs independently; its [Ignored Build Step still consumes quota](https://vercel.com/docs/monorepos#ignoring-the-build-step). Avoiding the push is what saves deployments.

## Delivery audits

Ask Build: **“Run a Technical Lead delivery audit.”** This is a read-only check across tickets, separate from individual reviews and process retrospectives. For example, local seed tests may pass while a new hosted database is empty. Who loads it before first use, and where is the evidence?

The developer checks `backlog doc view doc-7 --plain` against `backlog task list -s Done --plain` before work and after acceptance. Include archived completions from `backlog/archive/tasks/`. Compare IDs, not ticket numbers or last-edit dates. Run a fresh `tech-lead` audit before the first feature if there is no checkpoint, after five distinct newly completed tickets, or whenever you ask. This is part of the developer's workflow, not a background scheduler.

If an audit is blocked, **stop and resolve it before proceeding**. Do not advance the checkpoint or use an older report to clear work. This differs from an open finding in a completed report, which stops only the affected gate.

After a completed audit, the developer records the date, Done IDs and report in **doc-7** via `backlog doc update`, preserving earlier entries. Count from this new checkpoint, including after an on-demand audit. The lead reports only; the developer handles follow-up.

### Audit follow-up

In the same session, and on entry to the next developer workflow if interrupted:

1. Read doc-7. Compare each dated report (including later work and evidence gaps) to its **Follow-up** section. Missing entries are untriaged, never cleared. Use a unique report ID and stable finding key, e.g. `20261215-01/F1`. Split independent actions. Reuse an existing key for the same issue in later reports by linking back to it.
2. Search Backlog by subject before creating anything. Check the actual scope, not just the number. For a promotion, match the subject **and** promotion evidence such as a Git rename or matching original creation timestamp and content. Check archived namesakes. If ambiguous, keep open, flag the uncertainty and ask for confirmation. If confirmed, append the new link and check the promoted item's inherited comments.
3. Correct only unambiguous inconsistencies within developer authority. Propose approved-ticket changes for PO consent. For uncovered work create a draft under normal review and outline limits. Never promote, accept, start extra work or change approved scope. Tickets are the work queue; don't copy their specs into doc-7.
4. Append a dated entry under the report's Follow-up heading: **key · status · owner · affected work and links · gate · next action · evidence or decision**. The last entry per key governs, even without a ticket. Re-read before each CLI update: `backlog doc update` replaces the body. Preserve reports, earlier entries and checkpoints. On a change of evidence, decision or ownership, append rather than overwrite.
5. Check both directions. Each linked active draft or task needs one `doc-7 <key>` comment per finding, not a specification edit. Search comments first; reuse inherited links. If interrupted, repair only missing links or entries. Never repeat the audit, duplicate a draft or append an unchanged status just to resume. Report corrections, tracked work, PO decisions and manual actions, blocked gates and unblock steps in one message. No extra reviewer for bookkeeping.

Use **pending PO** for a decision or action, **tracked** for work with a current ticket or draft, **resolved** only with verified evidence, **deferred** with the PO's reason and revisit trigger, or **rejected** with the PO's reason. The developer cannot defer or reject. A ticket link or Done status alone is not verification.

### PO decision inbox

In [Backlog](http://localhost:6420) → **Drafts**, look for **PO decision** titles with the `po-decision` label. Comment on the card or tell Build the full key and your answer, for example `20261215-01/F3: Approve the investigation`. To decline, give a reason. To defer, give a reason and a date or event for revisiting it. Confirm manual actions separately, without posting secrets. **Don't promote the card.** It asks a question about existing work; it is not the work itself.

Build processes replies when you next work with it, not while it is closed. At every developer workflow entry (including resumption) and after audit follow-up:

1. Read the latest Follow-up entry per key in doc-7, not the historical inbox index. Check deferred triggers. List active drafts with `backlog draft list --plain` and read matching cards and comments using `backlog draft view <id> --plain`. Match the **full report/finding key and subject**, never a reused draft number. Exclude question cards when searching for implementation work.
2. For each `pending PO` finding, reuse the matching card. If absent, recheck before `backlog draft create "PO decision <key> - <question>" -l po-decision -d "<details>"`. Include the recommendation, affected IDs, deadline or gate, any manual action and the reply instructions above. Use `backlog draft edit` to add `--doc doc-7` and the single `doc-7 <key>` comment if missing. Append the card link to the report's PO inbox in doc-7 if missing. Repair only missing parts on replay. For identical duplicates preserve replies and links on one card before archiving redundant copies; flag conflicting identities or replies for confirmation.
3. Compare the card and reply with the **latest proposal**. If it changed, update the same card, note the revision and request a fresh answer. Accept only an explicit PO chat response or confirmed PO comment on that version. An author label alone is not proof. Missing, stale, ambiguous or conflicting answers stay open. Never infer consent from silence, a label, promotion or archival.
4. Append the dated answer, source, scope, remaining action and disposition to doc-7 **before** archiving. Do not process the same reply twice. Approval permits only the stated action; track the work separately until verified. Keep `pending PO` and show the remaining question on the same card if a manual step or part of the answer is missing. Record a reason for rejection or deferral and a revisit trigger for deferral. All [delivery gates](#delivery-gates) still apply.
5. Once fully answered, verify the saved entry, then `backlog draft archive <id>` and append the archive reference to the index. If interrupted, finish only the missing step. When a deferred question comes due, append `pending PO` and reuse or recreate the card with the same key and subject, linking the previous decision and the new card. Backlog 1.57.4 has no `draft restore` and can reuse numbers. Give a replacement title a distinct suffix (`reopened 2`, `reopened 3`, …) and identify each occurrence by its path and creation time. Never replay a previous occurrence's answer. Keep historical links; the latest link governs. Use the [CLI](https://backlog.md/docs/cli/) for all changes.

### Delivery gates

Before starting any ticket and again immediately before merging any PR, check current doc-7 entries against the actual change, prerequisites and release, including `small`. Finish missing triage. Stop at the affected gate for open blockers, ambiguous matches or missing verification. Record the key, owner and unblock step. Keep unrelated and remedial work moving; a release hold need not block development.

The lead checks doc-7 at the next audit and every built-work review, even between audits. For a release blocker require current lead evidence covering this release. Reuse that review if still valid; if absent, stale or a blocker affects `small`, get a focused read-only lead verification before release. This is a release check, not another code review. Apply the same review loop to that verification without changing which release holds apply.

Tracking, rejection, ordinary deferral and ticket acceptance do **not** waive a release blocker. Without a verified fix, only an explicit recorded PO authorization naming **both risk and release**, verified by the lead, lifts that hold for that release alone. Append the decision and evidence under the key, preserving its disposition and follow-up. Never waive other gates or approved criteria. Recheck on the next release.

See [replay exercises](setup.md#audit-follow-up-exercises) and the Google SRE guidance on [action owners](https://sre.google/workbook/postmortem-culture/) and [launch checklists](https://sre.google/sre-book/reliable-product-launches/).

## Visual design

For new or changed interactions, [the UX architect specifies behaviour](design-principles.md) before visual design. The developer adds measurable criteria and plans how to test the actual transition, including what should stay still. Changing intended behaviour is not a `small` fix.

Request a mockup explicitly or expect one for a new screen, redesign, new visual pattern (including a component without an existing pattern) or theme. Routine reuse, minor fixes and backend work skip this step unless you ask. An explicit request cannot take the small path. Outlines wait for full specification.

Where mockups cover interactions, compare the same page before and during use. For example, check the heading below the language switcher in both states. The developer later verifies those transitions in a browser and supplies the evidence for independent usability review, even when no new visual was needed.

After UX, the developer asks you to authorize every [paid Console](setup.md#ui-designer) run individually — mockup creation, revision and render inspection alike; your yes covers that run only, and no single approval covers a later run, a draft or a ticket. The designer writes standalone HTML with embedded CSS. The developer renders it at all five widths and returns screenshots to the designer for inspection. Any missing access, credits, mockup or inspection blocks readiness; the developer records why. The draft links the final files with instructions for viewing them. After implementation, compare the page or Storybook story in the final summary with the approved visual before moving the ticket to Done.
