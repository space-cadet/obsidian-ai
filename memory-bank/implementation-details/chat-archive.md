# Chat Archive (export / import)

*Created: 2026-12-14 19:06:36 IST*
*Last Updated: 2026-12-18 00:50:00 IST*

Task: [T79](../tasks/T79.md). Code: `src/chatArchive/`.

## Modules

| File | Role |
|------|------|
| `serialize.ts` | MD / JSON / JSONL serialization (`serializeChatExport`, `streamChatExportToSink`), filenames; strips `hydrated` |
| `resolve.ts` | Loads messages of index-only chats via `peekSessionMessages` (`resolveSingleSessionForExport`, `resolveSessionsForExport`); failures flagged `_messagesUnavailable` |
| `frontmatter.ts` | Writes/reads Markdown YAML frontmatter (JSON-valued, valid YAML) |
| `parse.ts`, `parseMarkdown.ts` | JSON, JSONL and Markdown import; `parseSessionArchiveDetailed` returns `{ sessions, skipped }` |
| `detect.ts`, `scan.ts` | Name-only candidate list (`.json`, `.jsonl`, `.md`; excludes `chat-lab-settings*`); no file reads |
| `importPlan.ts` | `planImport`: new vs duplicate chats |
| `saveToVault.ts` | Vault save helpers (`saveToVault`, `streamToVault` incremental `create`+`append`); `exportFolder`; timestamp retry only on "already exists" |
| `actions.ts` | `exportChats`, `importChatsFromFiles`, `pickAndImportChats` |
| `requests.ts` | Lets commands ask the chat view to open History (optionally Select mode) |

`utils/exportChat.ts` and `utils/importChat.ts` re-export for compatibility.

## Export rules

- Index-only chats are read with a pure peek; resolved copies are export-local.
- Vault exports stream incrementally via `streamChatExportToSink` + `streamToVault` (one session in RAM at a time, yielding between sessions) so large bulk exports avoid OOM on mobile. Multi-session Markdown runs an O(1)-memory metadata preflight before writing YAML frontmatter.
- Unreadable chats: metadata kept, `_messagesUnavailable: true` (JSON/JSONL),
  `messagesUnavailable: true` in frontmatter (Markdown), Notice lists them.
- Markdown frontmatter keys: `chatlab` (version 1), `id`, `title`, `created`,
  `updated`, `messageCount`, `tags`, `messagesUnavailable`; multi-chat files use
  `exportedAt` and a `sessions:` list of JSON objects in section order.
- Markdown omits message ids, tool-call structure and telemetry.

## Import rules

- The picker reads nothing; chosen files are read and parsed afterwards. A bad
  file is reported by name and does not stop the others.
- Duplicates (id exists, deleted tombstone, or repeated across files) need a
  choice: skip, import as copies, cancel. Markdown without frontmatter gets
  fresh ids and so is never a duplicate.
- Chats flagged unavailable are skipped with a warning.

## UI

- Chat History (`SessionPickerModal.tsx`): Import…, Select/Done, selection bar,
  themed `FormatMenu.tsx`. "Select all N" = chats currently shown (tag filter +
  search); earlier selections hidden by a filter remain selected and are counted.
- `ChatImportModal` (multi-select picker) and `ImportDuplicatesModal` are
  Obsidian `Modal`s in `src/modals/`.
- Styles in `styles/_chat.css` use Obsidian theme variables only.

## Related

- `.claude/skills/code-change-schematic` produced the proposal page for this work.
- [settings-export-import](settings-export-import.md) covers the settings bundle.
