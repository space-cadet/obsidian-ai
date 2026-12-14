# Session 2026-12-14 — T79 export of unopened chats

*Created: 2026-12-14 18:07:23 IST*
*Last Updated: 2026-12-14 18:07:23 IST*

## Focus Task
T79: Export Unopened (Index-Only) Chats with Messages

**Status**: 🔄 ACTIVE

## Session Summary
- Starting commit `a08589b7f8a8a6ba7a7230c5dc384a0f3a7ae7aa` on `main`; work on
  branch `claude/export-unhydrated-chats`.
- Root cause: `ExportModal` passed index-only sessions straight to
  `serializeChatExport`. Single-session copy/export already peeked but
  dropped failures silently.
- Chose `plugin.peekSessionMessages` (ChatStorage pure read under the session
  I/O lock) over `hydrateSession`, so export does not change hydration state,
  memory residency or the save/sync path.
- Failure rule: peek throws or returns no messages while `messageCount > 0`.
  Partial reads are exported as read (index counts may include collapsed
  duplicates).

## Verification
- `tsc -p tsconfig.check.json`: pass.
- `pnpm test`: 87 files, 721/721 pass (11 new).
- `pnpm run build`: pass.
- Live Obsidian acceptance not run.

## Next Steps
- Live check in Obsidian; decide importer handling of `_messagesUnavailable`.
