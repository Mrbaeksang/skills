# Project instructions

For routing or instruction failures, start with the failing task. For entry selection or missed references, inspect the entry under `skills/` and the matching case in `evals/routing/`. For handoff failures, start at `common/agent-records.md` and `evals/continuity.json`. For packaging or releases, use `docs/development.md`.

For changes and PR preparation, follow [CONTRIBUTING.md](CONTRIBUTING.md). See [docs/development.md](docs/development.md) for verification and release steps. Keep behavior evidence and applicable/non-applicable cases proportional to the change; do not treat packaging checks as agent behavior verification.

This repository publishes portable Markdown skills. Canonical instructions live in `skills/<name>/SKILL.md`; `common/` is the single source for shared contracts. `npm run sync` updates generated references in each skill and the native plugin bundle. Commit those copies so direct installers receive self-contained skills; edit their common source rather than generated copies.

Search and edit sources only. `.ignore` hides the generated copies (`plugins/skills/` and the mirrored files under `skills/*/references/`) from default searches, and `npm run check` names the source to edit when a copy differs. Local working folders are ignored and never committed: `.scratch/` (working notes), `.worktrees/` (parallel checkouts), `.artifacts/` (evaluation runs).

This is an independent plugin. Explain its purpose through its own user needs, behavior, and contracts. Do not frame the README, marketplace description, or release notes as an adaptation of other skill collections or advertise research references there. Keep actual dependency instructions and required license notices accurate. Preserve existing historical evidence; new working notes follow `common/agent-records.md` rather than becoming public research reports.

Specialist procedures live in `common/workflows/`; direct-call SKILL.md entries and parent workflows link to the same procedure. Keep triggers explicit and follow-up scope bounded. Sync recursively includes only reachable shared references, rejects cycles/missing canonical leaves, and removes unused mirrors only when their bytes still match the canonical file. `references/workflows/` is reserved for generated content. Do not add cross-skill `../other-skill` links or nested SKILL.md copies: a single selected skill must install independently without duplicate discovery.

Maintainer scripts use Node.js 22.20+ and built-in modules; no dependency installation is required. For ordinary users, follow the [installation guide](README.md#설치) for native marketplaces or individual skills, including how to preserve existing skills with the same name.

When shipped skills, shared contracts, adapters, or marketplace content changes, increment both adapter manifest versions together, update CHANGELOG.md, and sync the bundle. Run `npm run check:release -- <base-commit>` before publishing. Follow docs/development.md for releases; a new Git commit alone does not update a versioned native plugin.

- Validate standalone references and native bundle drift: `npm run check`
- Test validation, containment, and preservation behavior: `npm test`
- Exercise the existing skills installer in an isolated project: `npm run smoke:install`
- Diff hygiene: `git diff --check`

Keep skill instructions portable: no personal paths, account credentials, runtime/session identifiers, or assumed platform tools. Platform-specific installation belongs in adapters/docs. Read `research/packaging.md` when changing packaging compatibility. Source validation is not evidence of agent invocation; record actual environment, input, output, and unrun boundaries for behavioral claims. Never overwrite an existing installation or unrelated user settings to make a smoke test pass.

## Pitfalls seen in maintenance

Add an entry only for a mistake that recurred or cost a rework and that no check catches yet. Move it into a check or an eval case once one can catch it.

- Checkouts differ in line endings (`core.autocrlf`). Normalize CRLF before counting characters or hashing shipped text, or a check passes locally and fails in CI.
- A rule moved behind a signal link is applied only when the signal wording matches how requests arrive (analysis and planning, not only changes). Compare before/after on the affected cases with several trials; single runs flip.
- `common/execution-contract.md` is capped by `MAX_CONTRACT_CHARS`. A new always-rule must replace or shorten an existing one, or live in the entry point that needs it.
- An isolated eval run is not the installed plugin. A user's own standing instructions (for example "avoid scope expansion") can outweigh a skill's optional-looking step: `baek` skipped `setup` 5 of 5 times through the installed plugin while the isolated case passed 3 of 3. The fix then held for a short request and failed for a long one that spelled out its conditions (5 of 7 skipped). Before calling a `baek` flow done, invoke it through the installed plugin in a scratch project with at least two request shapes (see docs/development.md), and put the competing instruction into the case request so the eval can fail.

Native plugin adapters consume the assembled `plugins/skills/` output. Repository skill folders also contain generated shared references for direct-copy installers. Preserve historical Python fixtures and execution records as evidence, separately from current Node.js maintenance commands.
