---
kind: edit_chunk
id: 2026-12-14-190636-T79-select-all-and-closeout
created_at: 2026-12-14 19:06:36 IST
task_ids: [T79]
source_branch: claude/export-unhydrated-chats
source_commit: 547ef8a6a49cbaa6eb015592a1493fa65bb9eb3a
---

#### 19:06:36 IST - T79: Make Select all follow tag and search filters; close out records

- Modified `src/components/presentational/SessionPickerModal.tsx` - "Select all N" selects the chats shown under the tag filter and search box; selections hidden by a filter stay and are counted.
- Modified `src/components/__tests__/SessionPickerModal.test.tsx` - Cover tag filter, search, hidden-selection count and export scope.
- Modified `CHANGELOG.md` - Add Unreleased entry for the export/import changes.
- Created `memory-bank/implementation-details/chat-archive.md` - Record module layout, export/import rules and UI behaviour.
- Modified `memory-bank/tasks/T79.md` - Rewrite to current scope, decisions and open questions.
- Modified `memory-bank/tasks.md`, `memory-bank/activeContext.md`, `memory-bank/session_cache.md`, `memory-bank/implementation-details/settings-export-import.md` - Refresh registry dependencies, focus and cross-links.
- Modified `memory-bank/sessions/2026-12-14-t79-export-unhydrated-chats.md` - Record the Select all correction and next steps.
