---
source_branch: fix/streaming-chat-export
source_commit: f47eaad
---

#### 00:50:00 IST - T79/T60e/T48/T15: Merge main and address branch code-review findings

- Modified `src/chatArchive/resolve.ts` - Extract `resolveSingleSessionForExport` for single-session peeking with `_messagesUnavailable` failure reporting
- Modified `src/chatArchive/saveToVault.ts` - Add `streamToVault` incremental `create`/`append` writer with collision retry and partial-file cleanup
- Modified `src/chatArchive/frontmatter.ts` - Preserve accurate `messageCount` on lightweight streaming metadata shells
- Modified `src/chatArchive/serialize.ts` - Port `streamChatExportToSink` into `chatArchive` across `md`/`json`/`jsonl` with YAML frontmatter, `hydrated` stripping, and unavailable-chat failure reporting
- Modified `src/chatArchive/actions.ts` - Wire `exportChats` vault destination to `streamToVault` + `streamChatExportToSink` with progress notice and failure warnings
- Modified `src/utils/exportChat.ts` - Restore compatibility re-export shim after merging `origin/main` (`674c028`)
- Deleted `src/components/presentational/ExportModal.tsx` - Accept removal from `origin/main` in favor of Chat History (`src/chatArchive/`)
- Modified `src/api/OpenResponsesParser.ts` - Preserve `item_id`, distinguish `function_call_arguments_done`, and correlate `item_id` to `call_id` in `parseOpenResponsesStream`
- Modified `src/agent/OpenResponsesLoop.ts` - Correlate `item_id`/`call_id`, separate provisional from finalized calls, gate execution strictly on finalized calls, and emit `partialArgsText`
- Modified `src/agent/AgentLoop.ts` - Accumulate `tool-input-delta` into provisional `partialArgsText` updates
- Modified `src/agent/types.ts` - Add transient `partialArgsText` field on `ToolCall`
- Modified `src/agent/ChatTurnOutput.ts` - Strip transient `partialArgsText` alongside `isProvisional` in `snapshot()`
- Modified `src/components/presentational/ToolCallNotification.tsx` - Display compact streaming partial-argument preview in summary and full preview when expanded
- Modified `src/agent/turnActions.ts` - Track `activeEdit` per session and expose `consumePendingEdit(sessionId)`
- Modified `src/agent/turnLifecycle.ts` - Scope edit-state reset on send to the specific edit being resubmitted
- Modified `src/context/semanticCompaction.ts` - Count actual media token weight via `estimateMessagesCompactionTokens` and fix retrieval hint to `start_message_index=0`
- Modified `__mocks__/obsidian.ts` - Enhance `Modal`, `Component`, `MarkdownRenderer`, and `Notice` test mocks
- Modified `src/chatArchive/__tests__/serialize.test.ts` - Add streaming unavailable-chat and Markdown frontmatter regression tests
- Modified `src/chatArchive/__tests__/actions.test.ts` - Add incremental streaming vault export and failure-warning test
- Modified `src/agent/__tests__/OpenResponsesLoop.test.ts` - Add `item_id`/`call_id` correlation, single-execution, and unfinalized-call tests
- Modified `src/agent/__tests__/ChatTurnOutput.test.ts` - Add transient `partialArgsText`/`isProvisional` stripping test
- Modified `src/agent/__tests__/turnLifecycle.test.ts` - Update manual compaction assertion for toast-only success
- Modified `src/context/__tests__/semanticCompaction.test.ts` - Add media token weighting and `start_message_index=0` hint tests
- Modified `src/hooks/__tests__/useMessageActions.test.ts` - Add edit-resubmit immediate clear regression test
- Modified `memory-bank/implementation-details/chat-archive.md` - Document streaming vault export helpers and O(1)-memory preflight
- Modified `memory-bank/activeContext.md` - Record merge commit `f47eaad`, `npm run build` + 795/795 test verification, and `wip/t40-shared-account` (`8f531ff`)
- Modified `memory-bank/session_cache.md` - Sync live session cache with commit `f47eaad`
- Modified `memory-bank/sessions/2026-12-17-streaming-export-t60e-compaction.md` - Update session verification and follow-ups
- Modified `memory-bank/tasks/T60e.md` - Record OpenResponses ID correlation and partial-argument UI progress
- Created `memory-bank/edits/2026-12-18/005000-T79-T60e-T48-review-fixes.md` - Canonical edit chunk
