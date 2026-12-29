# Baeksang Skills

Use `/skills:baek` in Claude Code or `$skills:baek` in Codex to delegate skill selection.
It chooses by the result you need. For example, ask it to check support for a feature and write team
instructions. It carries the evidence and open questions from `research` into `visual-brief`.
Ask for a short notice to get a paragraph you can share separately from the research.
Ask for just a command to get the current command, or ask what it checks to see its limits.
Ask for recommendations only to stop before execution. Call `review` directly for a read-only review.

Describe what happens when you use a screen. For example, “I tapped Reserve twice because nothing changed.”
`build` and `polish` choose feedback for the action and check it on screen. A quick response can skip
the loading indicator. A pending request should never look like a confirmed reservation.

Run `/skills:musk` in Claude Code or `$skills:musk` in Codex without a prompt.
It reviews the current project from first principles, questions assumptions and identifies work
to remove before simplifying, speeding up or automating what remains. It only makes changes on request.

**Workflow skills**

`baek`, `setup`, `talk`, `shape`, `spec`, `ticket`, `build`, `diagnose`, `improve`, `review`,
`musk`, `craft`, `write`, `visual-brief`, `present`, and `premium-web`.

Use `craft` to create or improve reusable
skills and verify their behavior; no prior shape or build invocation is required.
Use `write` to choose a topic, check the evidence, draft a post or edit a passage in the author's voice.
Use `visual-brief` for readable personal notes and shared documents and standalone HTML.
Use `present` for source-grounded, self-contained HTML presentations with visual,
interaction and offline checks; no development workflow prerequisite is required.

**Specialists**

`domain`, `research`,
`architecture`, `test`, `verify`, `clean`, `polish`, `optimize`, and `upgrade`.
Each installed skill includes only its reachable shared references, including nested
specialist procedures. Read them when their trigger applies, not all at startup.
Invoke any skill directly; sibling installations and the full workflow are not required.

On Claude Code use `/skills:talk`, `/skills:build`, or the equivalent names. On Codex
use `$skills:talk` or `$skills:build`. Individually installed skills use the short form,
such as `$musk`. Specialist references share the same canonical procedures as direct
calls. Loading a reference is not spawning a subagent or proof of a native skill call.

## Corporate websites

Use `build` for general web development. The private template owner can use
`$skills:premium-web` in Codex or `/skills:premium-web` in Claude Code.

> Review the company's official site and brand guide. Collect reusable images and fonts, list their sources and usage terms, and stop before implementation.

Only the launcher for `premium-web` is public. It uses Node.js 22+, Git and GitHub CLI
to verify repository ownership before downloading the private tools.

## Installation and updates

The repository's [installation guide](https://github.com/Mrbaeksang/skills#%EC%84%A4%EC%B9%98)
covers native marketplace setup and installing individual skills with `npx`.
For updates, follow the [update guide](https://github.com/Mrbaeksang/skills#업데이트).
For a local Codex marketplace, refresh its source folder and run
`codex plugin add skills@baeksang-skills`. The marketplace upgrade command applies to Git sources.
Report in chat by default. Do not generate unsolicited analysis Markdown or HTML
reports. Load the included agent-records procedure only for persistence, handoff,
or important decisions; reuse existing issues before adding local scratch records.
Windows Claude Code has bounded fixture evidence. Installation checks are separate
from model execution; unrun native-model and UI cases remain unverified.
Consult the source verification records for tested versions and remaining gates.

The host supplies file reading and task-specific shell, tracker and browser tools.
Missing tools and policy denials must be reported; this plugin does not install
credentials, services or browser integrations and does not bypass host policy.

[Source](https://github.com/Mrbaeksang/skills) · [Latest release](https://github.com/Mrbaeksang/skills/releases/latest)

Original content is licensed under the included MIT license. Documentation research
does not transfer third-party licensing rights to this project.
