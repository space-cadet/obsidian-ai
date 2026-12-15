# Session 2026-12-15 — Unmerged branch review and chat turn fixes

*Created: 2026-12-15*

## Branch review outcome
- `t69a-mobile-codex-auth-plan` (PR #10), `fix/codex-refresh-credential-race`
  (PR #11) and `t42-remote-storage` (PR #3) were already squash-merged into
  main; the branches are obsolete and safe to delete from origin. Deletion
  through the session's GitHub proxy was refused (HTTP 403), so it is pending.
  Tips at review: t69a `7b03453`, race fix `cb3ecb7`, t42 `2af3065`.
- `claude/export-unhydrated-chats` (PR #15, T79) remains open. Needs: prettier
  CI fix, unbounded filename-collision retry in `saveToVault`, Markdown import
  heading/telemetry-appendix parsing, import-picker Select all following the
  filter box, scope check of the unrelated skill and `AGENTS.md` change.
- `debug/chat-diagnostics`: capture feature superseded by Debug Mode
  (`agentStepTelemetry`); its bug fixes were ported (below).

## Fixes ported from `debug/chat-diagnostics`
- Over-budget request left the session `isStreaming: true`
  (`TurnLifecycle.startSend` threw before its `try`/`finally`). The error is
  now thrown inside the `try`, so the runtime resets and an error message shows.
- `useContextItems` re-synced per-chat context only on mount because its effect
  depended on a ref. It now depends on `activeSessionId` and runs as a layout
  effect.
- Not ported (unverified on main): `AgentApiManager` rethrowing `AbortError`.
- Tests: `useContextItems.test.ts` and an over-budget case in
  `useMessageActions.test.ts`; both fail without the fix.
