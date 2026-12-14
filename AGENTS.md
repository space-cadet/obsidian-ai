# Agent Instructions

Keep plugin behavior distinct from provider behavior. Test vault mutations with disposable notes and redact provider credentials.

Consult relevant existing Memory Bank records for ongoing work. Use memory-bank/integrated-rules-v6.12.md for recordkeeping.

## Agent Skills & Docs

### Issue Tracker

Issues and specs live in GitHub Issues for `space-cadet/obsidian-ai`; use the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain Docs

Single-context layout: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

Use non-interactive commands where appropriate. Preserve existing files unless replacement is intended.


## Session Completion

When handing off implementation work:

1. Update the relevant Memory Bank task and session records.
2. Run the relevant quality checks when code changed.
3. Review `git status` and the final diff.
4. Commit or push only when the user has requested or authorized it.
5. Summarize completed work, verification, and remaining follow-ups.

## Build & Test

Use the project package scripts for builds and tests. Redirect verbose output to
a temporary log and inspect concise diagnostics when a command fails.

## Limits

Do not add limits on file sizes, entry or result counts, listing or search depth, text or token length, image dimensions, retries, or timeouts unless the user asks for them. Prefer paging, streaming, or loading on demand over a cap. When a limit is unavoidable (a provider's hard API limit, or protection against crashes or running out of memory), state it in your reply and make it a named constant or a setting with a clear default. When the limit is reached, report it to the user or model (e.g. "showing 25 of 1,240"), never truncate silently.
