# Baeksang Skills

Use `/skills:baek` in Claude Code or `$skills:baek` in Codex to delegate skill selection.
It reads the relevant installed skills and carries results between tasks. Ask for recommendations only to stop before execution.

Fourteen directly callable workflow skills: `baek`, `setup`, `talk`, `shape`, `spec`, `ticket`, `build`,
`diagnose`, `improve`, `review`, `craft`, `visual-brief`, `present`, and `premium-web`. The last requires authenticated access as the private template owner. Use `craft` to create or improve reusable
skills and verify their behavior; no prior shape or build invocation is required.
Use `visual-brief` for readable personal notes and shared documents and standalone HTML.
Use `present` for source-grounded, self-contained HTML presentations with visual,
interaction and offline checks; no development workflow prerequisite is required.
Nine callable specialists: `domain`, `research`,
`architecture`, `test`, `verify`, `clean`, `polish`, `optimize`, and `upgrade`.
Each installed skill includes only its reachable shared references, including nested
specialist procedures. Read them when their trigger applies, not all at startup.
Invoke any skill directly; sibling installations and the full workflow are not required.

On Claude Code use `/skills:talk`, `/skills:build`, or the equivalent names. On Codex
select the installed skill by its source and invoke `$talk`, `$build`, and the
equivalent names. Specialist references share the same canonical procedures as direct
calls. Loading a reference is not spawning a subagent or proof of a native skill call.

The repository's [installation guide](https://github.com/Mrbaeksang/skills#%EC%84%A4%EC%B9%98)
covers native marketplace setup and installing individual skills with `npx`.
No package build is required.
Report in chat by default. Do not generate unsolicited analysis Markdown or HTML
reports. Load the included agent-records procedure only for persistence, handoff,
or important decisions; reuse existing issues before adding local scratch records.
Windows Claude Code has bounded fixture evidence. Installation checks are separate
from model execution; unrun native-model and UI cases remain unverified.
Consult the source verification records for tested versions and remaining gates.

The host supplies file reading and task-specific shell, tracker and browser tools.
Missing tools and policy denials must be reported; this plugin does not install
credentials, services or browser integrations and does not bypass host policy.

Source, installation routes and release receipt: https://github.com/Mrbaeksang/skills

Original content is licensed under the included MIT license. Documentation research
does not transfer third-party licensing rights to this project.
