# Session: Streaming Chat Export, T60e Tool-Call Streaming, Compaction UX & Android Fixes

*Date: 2026-12-17 — 2026-12-18 IST*
*Branch: `fix/streaming-chat-export`*
*Base commit: `a08589b`*
*Tasks: T20, T60e, T48, T48c, T15, T17a, T69a*

## Summary

Diagnosed and fixed an Android OOM crash during bulk chat export, added **Generate title** to the main overflow menu, implemented provisional tool-call streaming (T60e), improved compaction retrieval/visibility and `!debug` UX (T48/T15), elided older PDF base64 on history replay, and fixed two live-testing bugs (edit-resubmit race condition and background auto-title error toasts).

## Key Changes

- **Streaming chat export (T20/T79)**: Merged `origin/main` (`674c028`) and ported `streamChatExportToSink` (`md`, `json`, `jsonl`) + `streamToVault` directly into `src/chatArchive/` (`resolve.ts`, `serialize.ts`, `saveToVault.ts`, `frontmatter.ts`, `actions.ts`), preserving Markdown YAML frontmatter, `hydrated` stripping, and unreadable-chat warnings (`_messagesUnavailable` / `failedChats`).
- **Generate title (T15)**: Added **Generate title** before **Generate tags for this session** in `ActionBar.tsx` / `ChatToolbar.tsx` / `ChatApp.tsx`.
- **Tool-call streaming (T60e)**: Forwarded `tool-input-start`/`delta`/`end` (`streaming.ts`) and `function_call_arguments.delta`/`done` (`OpenResponsesParser.ts`, `OpenResponsesLoop.ts`), correlated OpenResponses `item_id` ↔ `call_id` with finalize-only execution, added provisional *"Preparing…"* tool cards with streaming partial-argument previews and in-place upsert (`ChatTurnOutput.ts`, `ToolCallNotification.tsx`), and fixed `<StreamingBubble>` gating (`ChatMessages.tsx`) when tool calls precede text.
- **Compaction, `!debug` UX & PDF elision (T48/T48c/T15)**: Added `session_id` + `start_message_index=0` retrieval hint and true media token weighting (`semanticCompaction.ts`), inline `Compacted N earlier messages · View summary` divider (`ChatMessages.tsx`), `!debug compaction` + `!` command autocomplete (`debugCommands.ts`, `builtinCommands.ts`, `ChatInput.tsx`, `ChatInputDecorations.tsx`), temporary modal for `!debug` output, toast-only success for `!debug compact`, and PDF base64 replay elision (`historyBuilder.ts`).
- **Bug fixes (T15)**: Scoped edit-state clearing on send strictly to the specific edit being resubmitted (`turnActions.ts`, `turnLifecycle.ts`) and added `{ silent: true }` for background auto-title calls (`api.ts`, `sessionTitle.ts`).

## Live Acceptance & Verification

- Initial commit `a7265e3` verified live on Android (162 MiB export, tool-call streaming, T17a Dataview, T69a Codex auth).
- After merging `origin/main` (`674c028`) and addressing all code-review findings: 795/795 Vitest tests across 97 suites and production esbuild bundle pass (pending user commit; Android re-install/retest still needed for the post-review build).

## Remaining Follow-Ups

- Commit the merged `fix/streaming-chat-export` review fixes (and restore stashed unrelated T40 files afterwards).
- Re-install and retest the updated build on Android.
- Content-addressed disk attachment blob store (`attachments/<sha256>.<ext>`) + `inspect_attachment` tool + WebDAV blob sync.
- Generic streaming phase indicator (*Thinking → Preparing → Executing → Waiting*) in `ChatMessages.tsx`.
