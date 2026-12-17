# Active Context

*Last Updated: 2026-12-18 00:50:00 IST*

## 2026-12-18 — T20/T60e/T48/T15/T17a Streaming export, tool-call streaming, compaction UX, and Android fixes

- **Streaming chat export (T20/T79)**: Ported incremental `write`/`append` streaming (`streamChatExportToSink` + `streamToVault`) into `src/chatArchive/` across `md`, `json`, and `jsonl`, preserving `main`'s Markdown YAML frontmatter metadata, `hydrated` stripping, and unreadable-chat warnings (`_messagesUnavailable` / `failedChats`).
- **Tool-call streaming (T60e)**: Forwarded `tool-input-start`/`delta`/`end` (direct providers) and `function_call_arguments.delta`/`done` (OpenResponses), correlated OpenResponses `item_id` ↔ `call_id` with finalize-only execution, rendered provisional *"Preparing…"* tool cards with streaming partial arguments, and fixed `<StreamingBubble>` gating in `ChatMessages.tsx`.
- **Compaction, `!debug` UX & PDF elision (T48/T48c/T15)**: Added active `session_id` + `start_message_index=0` retrieval hint to `formatCompactionSummary`, real attachment/media token weight to compaction planning and hysteresis, an inline `Compacted N earlier messages · View summary` divider in the chat stream, `!debug compaction` + `!` command autocomplete popup, temporary modal display for `!debug` output, toast-only success for `!debug compact`, and PDF base64 replay elision in `historyBuilder.ts`.
- **Chat UI & lifecycle fixes (T15)**: Added **Generate title** before **Generate tags** in the overflow menu, scoped edit-state reset strictly to the specific edit being resubmitted, and suppressed spurious background auto-title error toasts (`{ silent: true }`).
- **Live acceptance**: User confirmed **T17a** (Dataview) and **T69a** (Codex auth) work live.
- **Branch state**: Committed initial pass at `a7265e3` and merged `origin/main` (`674c028`) + all code-review fixes at `f47eaad` on `fix/streaming-chat-export` (`npm run build` and 795/795 Vitest tests across 97 suites pass); unrelated T40/T77 WIP parked on `wip/t40-shared-account` (`8f531ff`).
- See `sessions/2026-12-17-streaming-export-t60e-compaction.md`, `edits/2026-12-18/002300-T20-T60e-T48.md`, and `edits/2026-12-18/005000-T79-T60e-T48-review-fixes.md`.

### 2026-12-14 — T79 chat export/import consolidation

- Multi/all export now includes messages of unopened chats. Export and import
  live in `src/chatArchive/`; Chat History has Import…, Select mode, bulk
  Copy/Export with themed menus; import picker lists json/jsonl/md by name and
  reads nothing until chosen; duplicate prompt; Markdown frontmatter.
- "Select all N" follows the tag filter and search box.
- Merged to `main` via PR #15 (`99512d2`). See [T79](tasks/T79.md),
  [chat-archive](implementation-details/chat-archive.md).

## 2026-12-14 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-14 08:57:19 IST confirmed 874 in both fresh HTML Downloads display fields and Current version 1.10.1; +2 from the previous confirmed 872 on 2026-12-12. The response was HTTP 200 with `cf-cache-status: DYNAMIC`. T77 remains active.
- See `sessions/2026-12-14-morning.md`.

## 2026-12-13 — T77 listing check unavailable

- Check unavailable at 2026-12-13 09:03:03 IST: direct host CLI retrieval failed because DNS could not resolve community.obsidian.md. No current Downloads fields or listing version confirmed; delta unavailable. Previous confirmed baseline remains 872 downloads, version 1.10.1 (2026-12-12 09:00:52 IST). T77 remains active.
- See `sessions/2026-12-13-morning.md`.

## 2026-12-12 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-12 09:00:52 IST confirmed 872 in both fresh HTML Downloads display fields and Current version 1.10.1; 0 change from the previous confirmed 872 on 2026-12-11. The response was HTTP 200 with `cf-cache-status: DYNAMIC`. T77 remains active.
- See `sessions/2026-12-12-morning.md`.

## 2026-12-11 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-11 09:01:41 IST confirmed 872 in both fresh HTML Downloads display fields and Current version 1.10.1; +1 from the previous confirmed 871 on 2026-12-10. The response was HTTP 200 with `cf-cache-status: DYNAMIC`. T77 remains active.
- See `sessions/2026-12-11-morning.md`.

## 2026-12-10 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-10 13:41:48 IST confirmed 871 in both fresh HTML Downloads display fields and Current version 1.10.1; +19 from the previous confirmed 852 on 2026-12-06. The response was HTTP 200 with `cf-cache-status: DYNAMIC`. T77 remains active.
- See `sessions/2026-12-10-morning.md`.

## 2026-12-09 — T77 listing check unavailable

- Check unavailable at 2026-12-09 08:59:18 IST: direct host CLI retrieval failed because DNS could not resolve community.obsidian.md across the initial request and cache-bypassed retries. No current Downloads fields or listing version confirmed; delta unavailable. Previous confirmed baseline remains 852 downloads, version 1.10.1 (2026-12-06 08:59:11 IST). T77 remains active.
- See `sessions/2026-12-09-morning.md`.

## 2026-12-08 — T77 listing check unavailable

- Direct host CLI retrieval failed because DNS could not resolve community.obsidian.md on both the initial request and cache-bypassed retry. No current Downloads fields or listing version confirmed; delta unavailable. Previous confirmed baseline remains 852 downloads, version 1.10.1 (2026-12-06 08:59:11 IST). T77 remains active.
- See `sessions/2026-12-08-morning.md`.

## 2026-12-07 — T77 listing check unavailable

- Direct host CLI retrieval failed because DNS could not resolve community.obsidian.md. No current Downloads fields or listing version confirmed; delta unavailable. Previous confirmed baseline remains 852 downloads, version 1.10.1 (2026-12-06 08:59:11 IST). T77 remains active.
- See `sessions/2026-12-07-morning.md`.

## 2026-12-06 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-06 08:59:11 IST confirmed 852 in both fresh HTML Downloads display fields and Current version 1.10.1; +1 from the previous confirmed 851 on 2026-12-05. T77 remains active.
- See `sessions/2026-12-06-morning.md`.

## 2026-12-05 — T77 listing check unavailable

- Direct host CLI retrieval failed because DNS could not resolve community.obsidian.md. No current Downloads fields or listing version confirmed; delta unavailable. Previous confirmed baseline remains 851 downloads, version 1.10.1 (2026-12-04 08:58:58 IST). T77 remains active.
- See `sessions/2026-12-05-morning.md`.

## 2026-12-04 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-04 08:58:58 IST confirmed 851 in both fresh HTML Downloads display fields and Current version 1.10.1; +2 from the previous confirmed 849 on 2026-12-03. T77 remains active.
- See `sessions/2026-12-04-morning.md`.

## 2026-12-03 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-03 09:45:47 IST confirmed 849 in both fresh HTML Downloads display fields and Current version 1.10.1; +5 from the previous confirmed 844 on 2026-12-01. T77 remains active.
- See `sessions/2026-12-03-morning.md`.

## 2026-12-01 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-12-01 09:00:50 IST confirmed 844 in both fresh HTML Downloads display fields and Current version 1.10.1; +4 from the previous confirmed 840 on 2026-11-30. T77 remains active.
- See `sessions/2026-12-01-morning.md`.

## 2026-11-30 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-11-30 09:05:05 IST confirmed 840 in both fresh HTML Downloads display fields and Current version 1.10.1; 0 change from the previous confirmed 840 on 2026-11-29. T77 remains active.
- See `sessions/2026-11-30-morning.md`.

## 2026-11-29 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-11-29 09:05:21 IST confirmed 840 in both fresh HTML Downloads display fields and Current version 1.10.1; +2 from the previous confirmed 838 on 2026-11-28. T77 remains active.
- See `sessions/2026-11-29-morning.md`.

## 2026-11-29 — T40 Android settings UI visible

- The user confirms the Shared Account settings section is visible in the
  Android vault, so the installed UI is loaded. This confirms UI visibility,
  not Clerk sign-in or API access. Those still need the account URL, shared
  Clerk key, and matching app-origin settings.
- See `tasks/T40.md` and
  `sessions/2026-11-28-user-chat-auth-review.md`.

## 2026-11-28 — T40 shared identity, separate chat mechanisms

- The user agreed Super Chat and Obsidian-AI should share online identity and
  people lookup, while keeping their chat systems separate for now. Super
  Chat's existing Clerk + Neon implementation is the reference; Obsidian-AI's
  relay remains its current chat path.
- The Obsidian Shared Account settings interface now supports Clerk
  sign-in/sign-up, profile loading, and exact verified-email lookup through the
  Super Chat API. It sends Clerk bearer tokens for `/me` and `/users/search`;
  the token is not saved in plugin settings.
- Search is not browseable and stays disabled until the signed-in profile has
  a verified primary email. Live acceptance still needs the shared Clerk key,
  account API URL, Clerk's allowed app origin, and the backend's matching
  authorized-party configuration. Super Chat T33 reports the hosted Clerk and
  Neon setup is not yet configured.
- Account identity does not replace relay participant identity or include
  local chats, vault content, or agent context.
- Chat Lab 1.10.1 was copied to the existing enabled plugin folder in the
  Android `Notes/typora-notes` vault; remote hashes match the local build, and
  Obsidian 1.15.1 meets the plugin minimum. Obsidian stayed running in the
  background during installation; the user later confirmed the settings UI is
  visible. Live auth is unconfigured.
- See `tasks/T40.md`, `tasks/T43.md`,
  `implementation-details/multi-user-chat-design.md`,
  `../../super-chat/memory-bank/tasks/T33.md`, and
  `sessions/2026-11-28-user-chat-auth-review.md`.

## 2026-11-28 — T39c Git tool integration handoff

- The Obsidian AI provider registry dynamically exposes capabilities declared
  by the Git provider, including the `destructive` risk class; no Git-specific
  host registration change is needed. T39c tracks end-to-end acceptance of
  `git.diff`, `git.diff_stat`, `git.unstage`, and `git.restore`.
- The sibling obsidian-git checkout has uncommitted provider changes on
  `codex/main-ts-modularity`; its session reports 45 tests and the production
  build passing. Calls through Obsidian AI remain unverified.
- In manual mode, the host asks before non-read tools run; with auto-approve on,
  they run automatically. The provider draft's `confirmed` argument for
  restore should be removed; it does not represent user approval.
- `git.diff_stat` currently counts the provider draft's single contiguous
  replacement hunk; separated edits can inflate additions and removals.
- See `tasks/T39c.md` and `sessions/2026-11-28-git-integration-tools.md`.

## 2026-11-28 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-11-28 08:57:51 IST confirmed 838 in both fresh HTML Downloads display fields and Current version 1.10.1; +2 from the previous confirmed 836 on 2026-11-27. T77 remains active.
- See `sessions/2026-11-28-morning.md`.


## 2026-11-27 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-11-27 09:03:36 IST confirmed 836 in both fresh HTML Downloads display fields and Current version 1.10.1; +1 from the previous confirmed 835 on 2026-11-26. T77 remains active.
- See `sessions/2026-11-27-morning.md`.


## 2026-11-26 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-11-26 08:59:08 IST confirmed 835 in both fresh HTML Downloads display fields and Current version 1.10.1; 0 change from the previous confirmed 835 on 2026-11-25. T77 remains active.
- See `sessions/2026-11-26-morning.md`.

## 2026-11-25 — T77 listing count confirmed

- Direct host CLI retrieval of the official listing at 2026-11-25 16:35:37 IST confirmed 835 in both fresh HTML Downloads display fields and Current version 1.10.1; +8 from the last confirmed 827 on 2026-11-22. The user-reported 831 on November 24 remains unconfirmed. T77 remains active.
- See `sessions/2026-11-25-evening.md`.

## 2026-11-24 — T77 user-reported count

- User reports 831 downloads at 2026-11-24 09:00:00 IST, +4 from last confirmed 827. Listing version is unconfirmed; retain 827 / 1.10.1 as the confirmed baseline. T77 remains active.
- See `sessions/2026-11-24-morning.md`.

## 2026-11-23 — T77 listing check unavailable

- Check unavailable at 2026-11-23 08:58:42 IST: direct host CLI retrieval failed because DNS could not resolve community.obsidian.md. No current Downloads fields or listing version confirmed; delta unavailable. Previous confirmed baseline remains 827 downloads, version 1.10.1 (2026-11-22 10:32:18 IST). T77 remains active.
- See `sessions/2026-11-23-morning.md`.

### 2026-11-22 — T77 listing check corrected to 827

- Direct command-line retrieval of the official listing at 2026-11-22 10:32:18 IST confirmed 827 in both HTML download display fields and Current version 1.10.1; +14 from the last confirmed 813 on November 18. This is fresh HTML evidence, not a rendered-browser observation. Corrects the earlier unavailable check; T77 remains active.
- Check unavailable at 2026-11-22 09:01:33 IST: live browser returned “Browser is not available: iab”; official web retrieval supplied a snapshot crawled four days ago. No current Downloads or listing version visibly confirmed; delta unavailable. Previous confirmed baseline remains 813 downloads, version 1.10.1 (2026-11-18 09:01:47 IST). T77 remains active.
- See `sessions/2026-11-22-morning.md`.


### 2026-11-21 — T77 listing check unavailable

- Check unavailable at 2026-11-21 08:57:42 IST: live browser returned “Browser is not available: iab”; official web retrieval supplied a snapshot crawled three days ago. No current Downloads or listing version visibly confirmed; delta unavailable. Previous confirmed baseline remains 813 downloads, version 1.10.1 (2026-11-18 09:01:47 IST). T77 remains active.
- See `sessions/2026-11-21-morning.md`.


### 2026-11-20 — T77 listing check unavailable

- Check unavailable at 2026-11-20 08:57:05 IST: live browser returned “Browser is not available: iab”; official web retrieval supplied a snapshot crawled two days ago. No current Downloads or listing version visibly confirmed; delta unavailable. Previous confirmed baseline remains 813 downloads, version 1.10.1 (2026-11-18 09:01:47 IST). T77 remains active.
- See `sessions/2026-11-20-morning.md`.


### 2026-11-19 — T77 listing check unavailable

- Check unavailable at 2026-11-19 09:05:20 IST: live browser returned “Browser is not available: iab”; official web retrieval supplied yesterday’s cached listing. No current Downloads or listing version visibly confirmed; delta unavailable. Previous confirmed baseline remains 813 downloads, version 1.10.1 (2026-11-18 09:01:47 IST). T77 remains active.
- See `sessions/2026-11-19-morning.md`.

### 2026-11-18 — T77 listing check confirmed

- Visibly confirmed 813 downloads and version 1.10.1 on the live official listing at 2026-11-18 09:01:47 IST, up 2 from the previous confirmed 811 on November 17. Both browser download displays agreed; web retrieval agreed. T77 remains active.
- See `sessions/2026-11-18-morning.md`.

### 2026-11-17 — T77 listing check confirmed

- Confirmed 811 downloads and version 1.10.1 on the official listing at 2026-11-17 09:03:06 IST, up 2 from 809 on November 16. Both download displays agreed. T77 remains active.
- See `sessions/2026-11-17-morning.md`.

### 2026-11-16 — T77 listing check confirmed

- Confirmed 809 downloads and version 1.10.1 on the official listing at 2026-11-16 09:19:18 IST, up 7 from 802 on November 14. Both download displays agreed. T77 remains active.
- See `sessions/2026-11-16-morning.md`.

### 2026-11-14 — T77 listing check confirmed

- Confirmed 802 downloads and version 1.10.1 on the official listing at 2026-11-14 08:57:23 IST, up 2 from 800 on November 13. Both download displays agreed. T77 remains active.
- See `sessions/2026-11-14-morning.md`.

### 2026-11-13 — T77 listing check confirmed

- Confirmed 800 downloads and version 1.10.1 on the official listing at 2026-11-13 08:59:07 IST, up 2 from 798 on November 12. Both download displays agreed. T77 remains active.
- See `sessions/2026-11-13-morning.md`.

### 2026-11-12 — T77 listing check confirmed

- Confirmed 798 downloads and version 1.10.1 on the live official listing at 2026-11-12 09:04:38 IST, up 6 from 792 on November 11. Both live displays agreed. T77 remains active.
- See `sessions/2026-11-12-morning.md`.

### 2026-11-11 — T77 listing check confirmed

- Confirmed 792 downloads and version 1.10.1 on the live official listing at 2026-11-11 09:06:08 IST, up 3 from 789 on November 10. Both live displays agreed. T77 remains active.
- See `sessions/2026-11-11-morning.md`.

### 2026-11-10 — T77 listing check confirmed

- Confirmed 789 downloads and version 1.10.1 on the live official listing at 09:04:46 IST, up 13 from 776 on November 7. Both live displays agreed. T77 remains active.
- See `sessions/2026-11-10-morning.md`.


### 2026-11-09 — T77 listing check ambiguous

- Check ambiguous: the live official listing displayed Downloads 788 and Current version 1.10.1; the official page snapshot crawled two days earlier displayed 776 and version 1.10.1. No confirmed count or delta recorded for this check. The last confirmed baseline remains 776, version 1.10.1 (2026-11-07). T77 remains active.
- See `sessions/2026-11-09-morning.md`.


### 2026-11-08 — T77 listing check unavailable

- Check unavailable: live browser returned “Browser is not available: iab”; official web retrieval is cached from yesterday (776 downloads). No current Downloads or listing version visibly confirmed; delta unavailable. Last confirmed baseline remains 776, version 1.10.1 (2026-11-07). T77 remains active.
- See `sessions/2026-11-08-morning.md`.


### 2026-11-07 — T77 daily listing check confirmed

- Visibly confirmed 776 downloads and version 1.10.1 on the official listing; both live browser displays and web retrieval agree. Change +4 from the last confirmed 772 (2026-11-05). T77 remains active.
- See `sessions/2026-11-07-morning.md`.


### 2026-11-06 — T77 listing check ambiguous

- Check ambiguous: live official browser displays 775 downloads in both places and version 1.10.1, while web retrieval (crawled three days ago) shows 701. Per conflicting-snapshot rule, no confirmed count or delta recorded; prior confirmed baseline remains 772. T77 remains active.
- See `sessions/2026-11-06-morning.md`.


### 2026-11-05 — T77 daily listing check confirmed

- Official live listing: 772 downloads, version 1.10.1 at 2026-11-05 08:58:50 IST; +10 from prior user-confirmed 762. Both displays agreed; T77 stays active.
- See `sessions/2026-11-05-morning.md`; prior discrepancy notes preserved.

### 2026-11-04 — T77 listing check unavailable

- Check unavailable/ambiguous: live browser returned “Browser is not available: iab”. Official web retrieval returned a snapshot crawled yesterday showing 701 downloads, conflicting with the prior user-visible 762. No current count or version visibly confirmed; Downloads, version, and delta remain unavailable. Prior entries preserved; T77 remains active.
- See `sessions/2026-11-04-morning.md`.

### 2026-11-03 — T77 daily listing check confirmed

- User sees 762 downloads; latest retrieved official snapshot shows 701, version 1.10.1. Record the discrepancy; reported value is +61 from last logged 701. T77 stays active.
- See `sessions/2026-11-03-morning.md`; November 2 user-reported 665 remains unconfirmed. Unrelated changes preserved.


### 2026-11-02 — T77 daily listing check unavailable

- Check unavailable: live browser returned “Browser is not available: iab”; web retrieval supplied only a three-day-old cached snapshot. No current Downloads or listing version visibly confirmed; difference unavailable. Previous confirmed count remains 602 (version 1.10.1, 2026-11-01 08:57:25 IST). T77 remains active.
- See `sessions/2026-11-02-morning.md`. Existing unrelated changes preserved; no source edits, commit, push, or schedule change.


### 2026-11-01 — T77 daily community download tracking

- Official listing visibly confirmed 602 downloads and version 1.10.1 at
  2026-11-01 08:57:25 IST; +35 from the prior confirmed 567. Both download
  displays agreed; no conflicting snapshot observed. T77 remains active.
- See `tasks/T77.md` and `sessions/2026-11-01-morning.md`.
- Documentation only; existing unrelated changes preserved. No source edits,
  commit, push, or schedule change.


### 2026-10-31 — T8 v1.10.1 security patch released

- 1.10.1 supersedes the just-published 1.10.0 after the production audit
  identified vulnerable Zod and `fast-uri` versions. The patched production
  audit reports no known vulnerabilities.
- Commit `bcd67ef` and annotated tag `1.10.1` are published. Release workflow
  `41169494941` and Format Check `41169494784` succeeded; detached-tag build
  hashes match the public assets. Tests: 710/710; build/typecheck and formatting
  pass. Live Obsidian checks remain unrun.
- README follow-up `7b7e735` puts Session Tags in the opening Feature
  Highlights and is pushed to `main`.
- User confirms the listing is updated; it was not independently inspected
  in this turn.
- See `tasks/T8.md` and `sessions/2026-10-31-v1.10.1-security-patch.md`.

### 2026-10-31 — T8 v1.10.0 released

- Version metadata and release notes are published in commit `dff32e6` with
  annotated tag `1.10.0`; GitHub's stable release page is live.
- Build/typecheck, 710 tests, repeated asset hashes, targeted formatting, and
  static policy checks pass. Release Actions run `41168741200` also passed.
- Local install and audit were limited by npm registry DNS at that release;
  CI installed and built successfully. The later production audit and security
  patch are recorded under 1.10.1. Live Obsidian checks remain unrun. See
  `tasks/T8.md` and the release session.

### 2026-10-31 — T78 PR #14 merged

- PR #14 merged into `main` as `661cb7890ea1cced801c8ee5df76434b6388a40a`;
  the local branch is `main` and matches `origin/main`.
- All four Codex review threads were addressed. Focused tests pass (37/37),
  the full suite passes (710/710), and production build, targeted Prettier,
  and `git diff --check` pass.
- T78 remains active for live History filtering/editing, Settings provider
  selection, and real-session normalization acceptance in Obsidian.
- See `tasks/T78.md` and `sessions/2026-10-31-t78-pr-merge.md`.

### 2026-10-30 — T78 follow-up Codex review fixes

- Tag CRUD agent tools now share the saved-session lock used by session rename
  and delete. Updated the generation telemetry mock and added a lock-target
  assertion; repaired the expected tool list and SyncLogger localStorage test
  fixture.
- Focused tests pass (37/37), the full suite passes (710/710), and production
  build, targeted Prettier, and git diff --check pass. Live Obsidian checks
  remain open.
- See T78, implementation-details/session-tags.md, and
  sessions/2026-10-30-t78-pr-review-follow-up.md.

The review-pending status below was superseded by the 2026-10-31 merge of
PR #14; see the entry above.

### 2026-10-30 — T78 Codex review fixes

- Provider/client failures now remain explicit in tag generation and are
  handled as failures by automatic and bulk flows. Manual generation merges
  into the latest shared session metadata after awaiting the provider.
- Commit `f23c53f` is pushed to PR #14; a fresh Codex review is requested and
  its response is pending.
- `git diff --check` passes. Tests and production build were not run for this
  follow-up. PR #14 is on `feat/session-tags`; live History and Settings
  acceptance remains open.
- See `tasks/T78.md`, `implementation-details/session-tags.md`, and
  `sessions/2026-10-30-t78-pr-review-follow-up.md`.

### 2026-10-30 — T78 sync and archive integration

- Fixed legacy-to-JSONL migration so it retains session tags and automatic-tag
  state. Chat Markdown now shows tags; JSON and JSONL exports preserve them,
  and Backup & Restore can import saved-chat JSON/JSONL archives as separate
  sessions, assigning new IDs on collision. Import does not trigger AI tagging.
- Tag metadata already travels in the existing whole-session sync payload;
  tag edits update `updatedAt` so the sync cache/index treats them as changes.
- Five focused files pass 48 tests; the production build/typecheck, Prettier,
  and diff checks pass. The broader suite reports 701 passing and the same six
  known failures. Live Obsidian archive import and remote sync remain open.
- See T78, T20, T24b, T42/T42a, T73, and
  `implementation-details/session-tags.md`.

### 2026-10-30 — T78 global vocabulary normalization

- Implemented the approved Normalize tags review/apply modal in Settings, local
  spelling proposals and optional related-term suggestions from tag names only.
- Selected merges preserve skipped tags and unopened transcripts, reject stale
  plans, update metadata timestamps, and support persistence retry (T24b).
- User-reported session-tag tools passed. Focused tests: 49 pass; production
  build passes. Full suite: 690 pass and the same six documented failures.
  Desktop/mobile browser harness passes; live Obsidian normalization is pending.
- See tasks/T78.md, tasks/T73.md, tasks/T24b.md,
  implementation-details/session-tags.md, and sessions/2026-10-30-t78-global-tag-normalization.md.

### 2026-10-30 — T77 daily community download tracking

- The official listing confirmed Chat Lab AI v1.9.1 at 498 downloads on
  2026-10-30 08:58:13 IST, up 51 from the prior confirmed count. T77 remains
  active with daily 09:00 IST checks; the full log is in `tasks/T77.md`.
- See `sessions/2026-10-30-morning.md` and
  `sessions/2026-10-30-t77-t8-record-transfer.md`.

### 2026-10-25 — T78 live acceptance and unified tag input

- The user confirmed the bulk Generate Tags modal and its live generated-tag
  preview work as expected in Obsidian. Live History filtering/editing, Settings
  provider selection, and agent-tool checks remain open.
- Manage tags uses one Search or create a tag field; it filters existing tags
  and supports creating a new label. Additional chip/list visual polish is
  deferred for now at the user's direction.
- The branch source remains on feat/session-tags; this update records
  acceptance only. See tasks/T78.md and the October 25 T78 session record.

### 2026-10-25 — T78 generated-tag preview and compact History tags

- Chat History now shows up to four session tags as chips, a +N overflow marker,
  and an accessible tag icon that opens the full Manage tags modal.
- Settings bulk generation now previews tags from the four latest completed
  sessions in the progress modal and announces each result contextually.
- Source commit 417881d passes 22 focused tests, production build, and
  git diff --check. The full suite was not rerun; its previous run on 62c8eb0
  had six unrelated failures. Live Obsidian acceptance remains pending.
- See tasks/T78.md, implementation-details/session-tags.md, and
  sessions/2026-10-25-t78-live-tags-ui.md.

### 2026-10-23 — T78 Chat History redesign

- Implemented the approved compact History layout with session search, an in-app tag filter with per-tag session counts, an initial expandable tag-count design, later replaced on October 25 by up to four chips, a +N marker, and an accessible manager icon. The tag picker uses one Search or create a tag input, opens on focus, supports keyboard selection, and stays in the modal flow. Load, copy, export, rename, and delete use inline Obsidian icons; copy/export retain format choices.
- Prettier, production build, and diff checks pass. The implementation is on `feat/session-tags`; automated tests and live Obsidian review were not run.
- Follow-up: the Manage tags picker now uses one search/create input with a scrollable full list and History-style rows with session counts. Formatting and production build pass; live Obsidian acceptance remains open.
- Added `implementation-details/session-tags.md` as the end-to-end T78 reference. Session tags remain separate from Obsidian note tags. The remaining UI requests were specified and addressed in the October 25 follow-up; live acceptance remains open.
- See tasks/T78.md, tasks/T20.md, tasks/T73.md, implementation-details/session-tags.md, implementation-details/message-selection-chat-history.md, and sessions/2026-10-23-session-tags-prototype.md.

### 2026-10-23 — T78 chat session tags prototype

- Implemented session tag persistence, manual tag editing/filtering in Chat
  History, plus opt-in tag suggestions for new sessions. Follow-up adds agent
  tools to list/add/rename/remove session tags, a compact provider selector,
  active-session generation in the chat overflow menu, and sequential bulk
  generation for untagged existing sessions in Settings.
- Branch: `feat/session-tags`; prototype commit `08e36de` is pushed. The T78
  follow-up is committed and pushed. Production build and `git diff --check`
  pass. Live Obsidian acceptance remains open. See `tasks/T78.md` and the
  October 23 session record.

### 2026-10-22 — v1.9.1 patch release and review acceptance

- Published commit `3114cb5`; the public release includes all four plugin
  assets and retains `minAppVersion` 1.11.4. The user confirmed the Obsidian
  review passed.
- 676 tests in 81 files, TypeScript, production build, targeted Prettier, and
  diff checks passed. GitHub Actions run `39815213172` was queued at the last
  check; its final status was not observed.
- See `sessions/2026-10-22-v1.9.1-release.md`.

### 2026-10-22 — v1.9.0 Obsidian review follow-up

- Fixed the review scan's only Error: Settings fallback heading now uses
  Obsidian's `Setting#setHeading()` API.
- Also fixed low-risk timer/animation, `window.crypto`, regex, redundant-await,
  interface-alias, cross-window element, and trash-aware deletion warnings.
  Broader type, async, DOM/network, prompt, and dependency warnings remain for
  scoped review.
- TypeScript and bundle build, targeted formatting, and diff checks passed.
  Review resubmission remains pending; published tag `1.9.0` is unchanged.

### 2026-10-22 — v1.9.0 version bump preparation

- Prepared a minor version bump from `1.8.0` to `1.9.0` in `package.json`,
  `manifest.json`, and `versions.json`; `minAppVersion` remains `1.11.4`.
- Added release notes for editable/effective agent prompts, saved-session
  tools, parallel replies, chat UI improvements, and session reliability fixes.
- Updated the GitHub release announcement. Replaced static password-button SVG
  markup with Obsidian `setIcon` calls to meet the release static-code policy.
- Pinned Node 22.22.3/pnpm 10 install, production build, 676 tests, production
  dependency audit, static policy scan, targeted Prettier, and diff checks
  passed. Two local builds produced identical release artifact hashes.
- Whole-repository Prettier reports 18 files outside this release change; the
  changed files pass. Obsidian desktop/mobile smoke checks were not run per the
  user's instruction not to use Obsidian.
- Published commit `c2ad898` as tag `1.9.0` and GitHub Release
  https://github.com/space-cadet/obsidian-ai/releases/tag/1.9.0. Release
  workflow `39808944364` passed and uploaded the plugin assets and checksums.
- See `sessions/2026-10-22-v1.9.0-version-bump.md`.

### 2026-10-22 — Whole PR #13 session status (T75/T75a/T13/T15/T24c/T60)

- The branch also includes T19/T45/T43/T71 chat UI work. The full session
  record summarizes prompt editing and preview, chat UI fixes, saved-session
  tools, parallel replies, and the review-driven lifecycle fixes.
- Existing PR #13 is updated through pushed head
  d0260385804179597789b468ecf277c72dbe3dde. Codex review was requested; no
  new response was visible at the last check. The user asked not to wait, so
  do not poll unless asked.
- The full suite passed at 672 tests/81 files before the final review fixes;
  the three follow-ups passed 30, 34, and 32 focused tests plus build and
  formatting checks. Full suite was not rerun on final head; live acceptance
  remains pending. See the October 22 session record.

### 2026-10-22 — PR #13 cross-pane session tools (T13/T15/T24c)

- `8b2a854` tracks active sessions per mounted view in the shared owner and
  blocks tool deletion when any pane has that session open.
- Agent open-session calls now use the invoking pane's local action in single
  and group chat; global open events remain for other entry points.
- 32 focused tests, production build, formatting, and diff checks passed. Full
  suite and live pane acceptance remain pending. Review was requested; no new
  response was visible at last check. Do not poll unless asked.
- Same shared-data/pane-local selection seam; no storage redesign was needed.

### 2026-10-22 — PR #13 lifecycle review corrections (T13/T15/T24c)

- `9ee80e6` settles pending tool approval before a closed-tab runtime is
  cleared. Background completion resets composer/edit/context state only if its
  originating session remains active; its session runtime is always cleared.
- Both P1 findings reproduced in focused regressions. 34 tests in two files,
  production build, formatting, and diff checks passed. Live Obsidian acceptance
  remains pending.
- Shared session data and reservations coexist with pane-local approval and
  composer state. These findings came from that boundary; fixes stay at the
  affected lifecycle call sites, with no broader ownership change.

### 2026-10-22 — PR #13 review corrections (T13/T15/T24c)

- Retry correction `25932cd`: prefer the shared-owner transcript over a stale
  React ref. Regression reproduced before the fix; 30 focused tests and build pass.

- `ad731d7` pins send history and compaction to the target session and
  checks shared run reservations before deletion, retry, or edit in another pane.
- Plugin-ID audit fix was already present. Expanded experimental changes were
  discarded; runtime ownership and the relay protocol were retained.
- 672 tests/81 files, production build, formatting, and diff checks passed.
  Live Obsidian acceptance remains pending. See today's session record.

### 2026-10-22 — Deletion approvals, Settings, and session lifecycle repair (T13/T15/T24c)

- Repaired session-scoped deletion approval actions: Approve all, Approve,
  Skip, and Cancel; tightened the approval card layout. Cancel supplies results
  for pending calls, preventing subsequent MissingToolResultsError failures.
  Already-absent deletion targets now report successful deletion.
- Restored Settings section rendering after the parallel-session option change
  by normalizing slider values and isolating section renderer failures.
- Fixed duplicate blank tabs after closing all tabs and choosing + or restoring
  a saved session. Preserved meaningful drafts and valid active selections;
  draft edits reach the shared owner immediately.
- Retained the existing shared-owner/JSONL design. Added view-disposal cleanup,
  corrupt-index write protection, and revision-baseline sync reconciliation
  that protects newer local edits and local deletions from delayed downloads.
- Source commits: `5112122`, `d71ebdf`, `2437044`, `a67044d`, and `1bd51c3`,
  pushed to `origin/codex/t75-agent-prompt-editor`; final worktree was clean.
  Production build and 670 tests in 81 files passed; formatting/diff checks passed.
- User completed the close-all-tabs then + check without reporting a further
  problem. Restore/search/link, draft/reload, deletion, cancellation, pane-close,
  and live WebDAV checks remain pending. Earlier user feedback said fixes seemed
  to work, but does not establish full Settings or device acceptance.
- See `sessions/2026-10-22-session-tools-and-parallel-generation.md` for the
  full-session continuation and acceptance checklist. This entry supersedes
  the earlier undiagnosed-delete-dialog checkpoint below.

### 2026-10-22 — Session tools and parallel reply handling (T13/T24c/T60/T15)

- Added agent tools to list, read, search, open, rename, and delete saved chat
  sessions. Search covers saved titles and message content with title/content
  scopes; reads and results are bounded or paginated. Deletion requires
  explicit approval.
- Creating a new tab now leaves another session's reply running. Settings
  includes `maxParallelChatSessions`, default five, and new sends and retries
  honor the configured limit.
- Source commits `70474e3` and `16f7034` are pushed to
  `origin/codex/t75-agent-prompt-editor`. Full suite passed (645 tests in 80
  files), along with the production build, formatting, and diff checks.
- Live acceptance remains open. The user reports the approve/reject dialog for
  session deletion does not work; diagnosis and independent reproduction are
  open. See `tasks/T13.md`, `tasks/T15.md`, and
  `sessions/2026-10-22-session-tools-and-parallel-generation.md`.

### 2026-10-21 — Chat attachments, equations, tabs, and reply visibility (T19/T45/T43/T15/T71)

- Fixed the AI SDK PDF file-part schema and normalized old saved `mimeType`
  parts for single-agent and group replay. PDF cards now show only an icon and
  filename, without the oversized Save/Open buttons.
- Long MathJax expressions scroll horizontally inside their own containers;
  surrounding text stays fixed and vertical overflow is hidden.
- Added a per-tab generation spinner with accessible busy state. The More menu
  now uses separators instead of section headings.
- Follow mode now handles late transcript layout changes while preserving a
  user's manual scroll away from the latest reply.
- Source commits `c97cf29`, `3ee82a4`, `3d83f82`, `024117f`, `6412040`, and
  `320638e` are pushed to `origin/codex/t75-agent-prompt-editor`. Production
  build and full suite passed (78 files, 633 tests). Live Obsidian acceptance
  remains unverified.
- Memory Bank follow-ups recorded in the task and implementation docs, the
  session record, and the canonical edit chunk. See
  `sessions/2026-10-21-chat-attachments-equations-tabs-scroll.md`.

### 2026-10-21 — Latest effective system prompt preview (T75a under T75)

- The Agent prompt modal now switches between the editable shared base prompt
  and a read-only preview of the latest system message actually sent to a model.
- Single-agent capture uses the final model history after runtime tool-catalog
  guidance is added. Group chat captures each participant's composed prompt and
  labels it with that agent and model.
- The preview can be copied and is kept in memory only until Chat Lab reloads.
  Note and attachment bodies remain separate message context and are not part
  of the system prompt.
- `get_agent_prompt` also returns the latest captured system prompt with its
  content, label, and capture time. The user confirmed the preview and tool
  access work.
- Production build, changed-file Prettier checks, and `git diff --check` passed
  for the implementation commits. Automated tests were not run.
- Switching between prompt views preserves any unsaved base-prompt draft.
- See `tasks/T75a.md`, `sessions/2026-10-21-effective-system-prompt-preview.md`,
  and the T75a edit chunk.

### 2026-10-21 — Agent prompt management and legacy editor removal (T75)

- The shared base prompt now lives in `settings.agentPrompt`, includes
  Obsidian-compatible LaTeX delimiters, and is used by single-agent and
  group-agent requests.
- Settings → Chat Defaults opens a native modal for viewing, editing, saving,
  cancelling, and restoring the prompt. Agent tools can read, update, and
  reset it; update/reset require Developer mode.
- Removed the legacy selection/cursor tooltip editor, its prompt history and
  custom editor commands, and current references in user-facing docs. Chat
  Apply-to-Note diff review remains available.
- `pnpm run build`, changed-file formatting checks, and `git diff --check`
  passed. T75 was committed as `59c26b1` and pushed to
  `codex/t75-agent-prompt-editor`.
- Historical entries below are retained; T43 and T61 have dated follow-ups.
- Latest effective-prompt preview and tool access are tracked in subtask T75a.

### 2026-10-21 — Obsidian math delimiters in agent prompts

This entry records the state at the end of the math-prompt session, before the
later T75 prompt-management follow-up below.

- Added an explicit rule to the normal chat and multi-agent system prompts:
  use `$...$` inline and `$$...$$` for display math, and avoid the
  backslash-parenthesis/bracket delimiters Obsidian does not render.
- The main system prompt has no Settings editor. `!debug history` does not show
  it; it builds a model-history preview with an empty system prompt. Settings
  expose selection/cursor prompts, custom command prompts, and persona context.
- Prettier and the production build passed; tests and live Obsidian acceptance
  were not run. Changes remain local and uncommitted.

### 2026-10-21 — Empty-chat splash image

- Added the user's selected robot assembly-line image to the empty chat view.
  The supplied image already includes `v1.8.0`; the plugin resolves it from
  its installed `assets` folder and the package script copies it into releases.
- Showing the splash immediately persists a first-run flag, so existing
  installations without the flag are treated as having seen it. It has no
  dismiss button and remains in the current empty chat until the first message;
  later loads use the standard prompt.
- Production build, release packaging, and `git diff --check` passed. The
  bundle, stylesheet, and image are installed in the active `typora-notes`
  vault with matching SHA-256 hashes. Reload Chat Lab for live visual review.

### 2026-10-21 — `read_note` character-range support

- Added 0-based character-range reads for long and minified files. Default
  range is 6,000 characters; maximum is 8,000. The result reports the range,
  total characters, `next_offset`, and `has_more` while retaining full-file
  fingerprinting.
- The agent-facing result formatter now exposes line/character continuation
  metadata, and both system prompts tell the agent to read through the file
  before claiming a complete inspection.
- Formatting, TypeScript/production build, and diff checks passed. Tests were
  not run. The default agent turn remains limited to five tool steps, so a
  605 KB file cannot be fully traversed in one turn with these chunks alone.
- The built `main.js` is installed in the active `typora-notes` vault and its
  SHA-256 matches source. Reload is needed to activate it; live acceptance is
  pending.

### 2026-10-21 — Past-session title search correction

- Added a `scope` option to `search_past_sessions`, including title-only and
  message-only search. Prompt guidance directs title-specific requests to use
  the title scope and the searched term alone.
- Default mixed searches prioritize title matches so recent message results
  cannot push older title matches off the first page. This explains the
  reported Duolingo mismatch: title matching existed, but was mixed with and
  ranked behind message hits.
- Formatting, TypeScript/production build, and diff checks passed. Installed
  `main.js` in the active `typora-notes` vault and verified it matches the
  source build. Tests and live Obsidian acceptance have not been run; reload
  the plugin to activate the updated bundle.

### 2026-10-21 — Toolbar updates, bounded reads, session search, and chat width

- Added **Check for Updates** to the Chat Lab toolbar overflow and connected it
  to the existing updater command.
- `read_note` now returns a bounded line range with start/end/total line
  metadata and `has_more`, while keeping the full-note fingerprint for safe
  edits.
- `search_past_sessions` now searches stored titles and message content with
  prefix and limited one-character typo matching. Title-only results open the
  chat without a message scroll target.
- Assistant message cards now fill the available chat width. Updated the
  generated stylesheet and the relevant tool/UI implementation notes.
- Production build and `git diff --check` passed. Tests and live Obsidian
  acceptance were not run. T24a's unopened-session search gap is unconfirmed;
  the user reports finding message content from a May 14 session in toolbar
  search. See T24a's validation note.
- See `sessions/2026-10-21-toolbar-and-chat-tool-fixes.md`.

### 2026-10-20 — v1.8.0 version bump preparation

- Prepared a minor bump from `1.7.1` to `1.8.0` in `package.json`,
  `manifest.json`, `versions.json`, and `CHANGELOG.md`. `minAppVersion` remains
  `1.11.4`.
- `pnpm version` updated the version files, then its configured hook stopped
  at `git add` because `.git` is read-only in this environment. A production
  build subsequently passed on 2026-10-21; no commit, tag, push, or publication
  was performed.
- Release gates and publication remain open; see T8 and the current session
  record.

### 2026-10-20 — PR #12 Codex review follow-up

- PR #12 was merged from `ui-chat-fixes` head `a79eca2` into `main` as merge
  commit `ef90e27f6bd7258924fe9a547740fdbf9f7b353d`. Two Codex review cycles added follow-up fixes in
  `1c63118` and `a79eca2` for per-session hydration/retry behavior, composer
  acceptance, empty transcript cleanup, and verified duplicate-only hydration.
- The latest Codex review reported one P1 and two P2 suggestions concerning
  send configuration across tab switches, the pre-append acceptance boundary,
  and persistence of transient empty sessions. The user chose not to pursue
  these specific findings; they remain review comments, with no corresponding
  source changes; the user chose to proceed with the merge.
- TypeScript, Prettier on the review files, and `git diff --check` passed;
  tests were not run for the review follow-up. Local setup edits in `CLAUDE.md`
  and `docs/agents/` remain uncommitted and outside the PR.
- The checkout is now `main` at `ef90e27`, matching `origin/main`. The latest
  version bump is `6db4933` (v1.7.1); 45 commits since then were reviewed for
  app changes. The version remains 1.7.1, and the next bump is deferred to a
  new session.

### 2026-10-19 — Shared session-state coordination plan

- T24c is complete. A plugin-scoped `SessionStateOwner` backs Chat Lab views, owns transcript
  readiness with its installed message payload, shares hydration requests,
  rejects late hydration after deletion, and serializes retryable persistence.
- Session initialization, view subscription, active-session hydration, send
  readiness, session-open hydration, captured send IDs, deletion tombstones,
  sync refresh, and persistent mutation operations now use the owner. Existing
  JSONL/index storage remains the durable layer.
- Six focused owner/session/send/lifecycle suites pass (58 tests); TypeScript
  and production build pass, and formatting and `git diff --check` are clean.
  Tabless-session preservation is centralized in `openSessionInTab`; both
  new-chat and restore-older-session paths use it. The user confirmed both
  flows work in the plugin. Focused suites passed (58 tests), and TypeScript,
  production build, formatting, and diff checks passed. Source commit
  `57fa849` is pushed to `origin/ui-chat-fixes`.
- T24b targeted persistence coverage remains a separate open item.

### 2026-10-19 — Productized chat repair and Settings shortcuts

- Source branch `ui-chat-fixes` is at `b77f72df755a4718d2662a4326a6efec27c77a6d`,
  pushed to `origin`; the worktree is clean. T11a remains in progress for final
  device confirmation and targeted repair coverage.
- The health-check repair modal previews safe duplicate cleanup and optional
  recovery of valid unindexed chats. It preserves conflicting or ambiguous
  records, gives skip reasons, and schedules verified, backed-up changes for
  startup after the user pauses sync on all devices.
- Health checks and repair actions use the existing logger. The modal reports
  scan progress. Health check limits are 3,000 files at 8 MiB each; repair
  preview limits are 1,000 files at 8 MiB each.
- Production build passed. `styles.css` was installed on `.21` with matching
  SHA-256 `337f4aad79cf252fa0eaee583628e1170eb72ebf999443a313d35640556d7a9d`.
  Obsidian remained running; final post-reload UI acceptance is pending. No
  tests were run and no repairs were applied because none were needed.
- Settings shortcuts now use a responsive visible-button grid; current
  collapsible sections and Expand/Collapse All controls are unchanged (T34).
- See `sessions/2026-10-19-chat-repair-ui-and-settings-shortcuts.md`, T11a,
  and T34. T24b remains the separate prevention task.

### 2026-10-19 — Chat Lab health repair closeout

- Source branch `ui-chat-fixes` is at `c366aae`; the current source and
  Memory Bank changes are local and uncommitted. Do not commit or push.
- T11a is complete for the read-only health check, bounded findings UI, and
  user-approved manual recovery. Productized repair controls remain out of
  scope. T24b remains active for persistence prevention; its targeted automated
  coverage is pending.
- The latest pre-repair report checked 287 files and showed 101 repeated IDs,
  two count mismatches, and 57 unindexed transcripts (15 empty). The backed-up
  recovery removed 101 byte-identical repeated rows, corrected five counts,
  indexed 42 nonempty transcripts, and removed 15 empty files. The original
  data backup remains on `.21` at
  `/storage/emulated/0/Download/chat-lab-health-repair-20261019-1011`.
- Obsidian launched with the recovered chats visible. Structural verification
  found 264 stable index entries; only one session's scroll position changed
  on launch. The user reports the final health check had no errors and no
  warnings. Recovered sessions have generated titles because their original
  title metadata was absent from the backed-up index.
- Build and Android install were recorded separately from test status. No
  targeted T24b tests were run for this closeout.
- See today's session record and T11a/T24/T24b.

### 2026-10-19 — Codex chat fixes and unresolved Android startup crash

- The Codex note-edit fingerprint fix (`9344ea5`) is user-confirmed. The
  Codex-scoped model picker (`152f2d0`) and composer cursor adjustment
  (`2154721`) remain without user acceptance. `2004e30` surfaces a complete
  tool call when its event arrives; provider buffering and partial arguments
  remain limitations.
- Android Chat Lab still crashes before tab selection, with the restored chat
  blank and no reply running. Reverting the tab change and trying active-only
  startup hydration did not resolve the reported crash. The cause is unknown.
- `ui-chat-fixes` was hard-reset and force-pushed to `2004e30`; both local and
  remote are clean at that commit. The startup hydration attempt (`d1aa297`) and
  the new-tab change (`752e74c`) are no longer on the branch.
- A production build passed while `d1aa297` was present; no Android acceptance
  or system/WebView crash trace is available, and no build was run after reset.
- See `sessions/2026-10-19-chat-fixes-android-startup-crash.md`, T15/T24, and
  `errorLog.md` ERR-20261019-001. Composer cursor acceptance remains open under
  T73.

### 2026-10-18 — ui-chat-fixes closeout

- Source commits `ab97b7c`, `ddb94d3`, `dddc18a`, and `f024a14` are pushed on
  `ui-chat-fixes`; local and remote heads match at `f024a14`.
- Composer wrapping and external-image token estimates were corrected. The
  thinking menu is calibrated to provider/model; Auto has an `A` marker and
  enabled levels show stacked bars. `read_settings` reports current-turn
  settings separately from global defaults without claiming provider-effective
  model or reasoning behavior.
- Production build, focused settings-tool tests (6), formatting, and diff
  checks passed. Live UI/tool acceptance was not reported.
- Deleted 15 old GitHub release records and 1,231 completed workflow runs.
  Six merged remote and four stale local branches were removed. Three old
  unmerged remote branches remain after auto-review rejected deletion.
- See `sessions/2026-10-18-ui-chat-fixes-closeout.md`. T73's broader map audit
  continues; T69a iOS/desktop and Dataview runtime acceptance remain open.

### 2026-10-17 — v1.7.0/v1.7.1 release closeout

- The user requested a README refresh for the plugin listing: removed the
  branding and privacy sections, reordered feature highlights and details,
  clarified multi-agent chat and multi-user relay, added history, sync,
  introspection, and usage highlights, prioritized Community Plugins, and
  shortened tool examples. The project-structure map was checked and
  “UI and design patterns” was removed from the tools section. Remote-human
  chat is marked in progress and omitted from Quick Start.
- Version `1.7.0` added Codex account sign-in, optional read-only Dataview DQL,
  capability introspection, and chat UI/reliability improvements. Version
  `1.7.1` raises the minimum Obsidian version to `1.11.4` and uses Obsidian CSS
  helpers for composer sizing and reference overlay positioning.
- Tag `1.7.1` is on `main` at `6db4933`; the user confirmed the release is
  online. Source-specific evidence remains under T69a, T17a, T28, and T73.
- Open follow-ups: T69a iOS and desktop acceptance, live Dataview runtime
  acceptance, and T73's broader capability-map audit.
- See `sessions/2026-10-17-v1.7.1-release-closeout.md` and the T8 release
  records.

### 2026-10-16 — T73 composer rewrite and T69a refresh-race fix

- The chat composer was rewritten on `fix/chat-input-composer` and merged to
  `main` at `a76ca2e`. The rewrite separates attachment and reference
  decoration behavior; the follow-up keeps pill outlines visible across wrapped
  lines without shifting caret alignment. The user confirmed the pill fix;
  production build passed. Composer tests and broader live Obsidian acceptance
  were not reported.
- PR #11 (`d492062`) prevents an in-flight Codex refresh from restoring a
  credential after sign-out or account/profile changes by checking that the
  stored credential still matches the refresh input. Regression coverage was
  added. T69a iOS and desktop acceptance remain open; T73's broader source map
  audit remains open.
- See `sessions/2026-10-16-composer-and-credential-refresh-closeout.md` and
  the T73/T69a records.

### 2026-10-16 — T69a Codex provider implementation and mobile acceptance

- Codex account access is implemented as a provider separate from OpenAI API
  keys. The user confirmed that the updated Android mobile flow works.
- Implementation details and compatibility limits are recorded in
  `implementation-details/external-service-authentication.md#codex`; T69a now
  links to that canonical implementation record instead of duplicating it.
- Focused tests and production build passed. One existing unrelated full-suite
  failure remains. iOS acceptance and desktop app-server/runtime decisions are
  still open.
- Source branch `t69a-mobile-codex-auth-plan`, source commit
  `bc1d8cb902fb5b9c567c801561a5160fddfcbbef`. See the T69a session record.

### 2026-10-06 — T73 reference-pill source reconciliation

- Corrected the task registry identity from Sage Workspace to Obsidian AI.
- Source commit `dba88eb` applies teal pills to selected note, folder, tag, and
  active-note references in compose/edit/display. The composer uses a
  non-layout-affecting decoration for caret alignment; file attachments remain
  separate chips.
- Production build and formatting passed. Tests and live Obsidian acceptance
  were not run. T73 remains active for the broader source-to-map audit.

### 2026-10-01 — T73 Chat component map and primary UI references

- T73 remains active for feature/source reconciliation; T73a is complete for
  the repository-neutral baseline and mockup set.
- The canonical map identifies the supplied mobile multi-tab and single-chat
  images, plus the optional-features overview, as primary visual references.
  The multi-tab attachment already matched its repository asset exactly; the
  other two were saved under descriptive names. Detailed message-anatomy
  images remain supplementary.
- Provider/model appears together in the references, but the current bubble
  renders model name only. Keep this as a documented implementation gap, not a
  claim of current behavior.
- Next: continue T73's source reconciliation and review feature-level gaps.
  No product source or tests changed in this documentation/assets update.

### 2026-09-30 — Android link fix and approved Chat Lab toolbar

- T28 is complete: `15b0f8e` preserves Obsidian-rendered anchor nodes and uses
  capture-phase delegation from the stable message container. Focused tests
  cover anchor identity, event ordering, and idempotence; the user confirmed
  the Android crash is fixed. Alias and external URL variants were not
  separately reported as retested.
- PR #9 merged the responsive Chat Lab toolbar into `main` at `62b2db5`. The
  CPU/count model button precedes Agents; Sync, Zen, and Settings are direct
  actions; bulk session export is under More, while per-chat copy/export stays
  in Chat History. The provider/model identity row remains passive and
  separate. The user approved the desktop and mobile layouts, including the
  larger mobile controls.
- Focused toolbar/model tests passed 12/12. The full test run reported 575
  passed and one unchanged `useMessageActions` AbortSignal assertion failure.
  No release/version bump was made.
- Source branch `main`, head `62b2db599decc91288e94436610a8993ab1af635`.
  See today's session record, T28, T58, and the toolbar/sync implementation
  notes.

### 2026-09-29 — Plugin self-description, chat tables, and link-crash follow-up

- `get_plugin_info` now returns manifest creator/contact information and active
  built-in capability descriptions (`1597a28`). Chat Markdown tables scroll
  horizontally (`bc00e4f`); the user confirmed the fix works.
- Link interception now awaits Obsidian navigation and traces its click path;
  the reported crash in a previously loaded chat remains open as T28 because
  the supplied log has no `[ChatLinks]` breadcrumb to establish handler entry.
- Repeated JSONL empty-write warnings were grouped into one Debug summary per
  save; the positive-count data-loss guard remains enabled (`e367c01`).
- Discussed Obsidian graph access: public metadata such as
  `metadataCache.resolvedLinks` can support plugin queries; the built-in Graph
  view is a visualization. No graph feature or vault map was built.
- Source head `30d83cd` on `main`; source builds passed during the session.
  No tests were run for the final logging change and live loaded-chat link
  acceptance is still pending. See today's session record.

### 2026-09-28 — Chat draft isolation and approval cancellation

- The composer remounts per session and stores unsent text on that session, so
  switching chats cannot submit one chat's text in another. Draft text and
  attachments now restore after restart; JSONL attachment payloads use a
  separate per-session file.
- Stop now aborts the turn, rejects and clears a pending tool approval, and
  both native and OpenResponses loops stop before starting further calls or a
  continuation.
- Added subtask T17a for the implemented optional, read-only Dataview DQL tool;
  the T39 Dataview provider remains future work.
- TypeScript, Prettier, and `git diff --check` passed; `npm run build` passed
  on 2026-09-28. Tests and live Obsidian/mobile behavior were not run.

### 2026-09-27 — T17a Optional Dataview DQL tool

- Added read-only `query_dataview`, exposed only when Dataview's public query
  API is available. It runs DQL through `tryQueryMarkdown` or the compatible
  `queryMarkdown` result API; DataviewJS is not executed.
- Query input is capped at 5,000 characters and formatted output at 12,000
  characters (8,000 by default). Tool exposure and execution share the normal
  built-in registry for native and OpenResponses calls.
- TypeScript and production bundle passed. Live Obsidian acceptance with
  Dataview installed remains unverified.

### 2026-09-26 — T69a Codex auth and T14 OpenClaw frontend direction

- Desktop Codex subscription auth remains a supported product option without
  requiring the Codex desktop GUI. Whether the plugin relies on an installed
  Codex CLI or manages the app-server runtime is still open. Mobile login and
  use must work independently, without a connected desktop host.
- The user wants Obsidian to serve as a paired chat frontend for a running
  OpenClaw instance on desktop and mobile. OpenClaw owns model and tool
  execution; each device pairs with the Gateway and keeps its identity and
  pairing credentials local. This is distinct from both Codex auth and the
  existing OpenAI API-key provider.
- T14 now records the Gateway transport separately from its existing HTTP
  OpenResponses path. Current source sends `previous_response_id` and submits
  the original request once; T14's old defect claims were corrected. Remaining
  protocol and live-provider acceptance is open.
- The Memory Bank task hierarchy remains the project task record. See today's
  session record and the T69/T69a/T14 task notes.

### 2026-09-26 — T69a Codex authentication contract checked

- Official Codex app-server documentation supports managed ChatGPT browser
  login and device-code login over the app-server account API. The server owns
  managed token persistence/refresh and exposes account status and logout.
- User requirement: Codex subscription sign-in must work directly on Obsidian
  mobile without a connected desktop Codex process. Official app-server's
  managed device-code flow exists, but its local transports require a host;
  direct mobile device auth is technically demonstrated by another Obsidian
  plugin, using undocumented Codex backend endpoints. Keep desktop and mobile
  adapters distinct and treat mobile as compatibility-sensitive.
- The local `codex` launcher currently fails because its bundled executable is
  missing, so no real authenticated probe has been run. See T69a and
  `implementation-details/external-service-authentication.md`.

### 2026-09-24 02:46 IST — v1.6.0 release and Community review complete ✅

- T8: `1.6.0` is published from release commit `e8b6629`; Deepak confirmed the
  Community Directory review passed and the new version is online. Full release
  history is in `CHANGELOG.md` and user-facing notes are in
  `docs/release-announcement.md`.
- T42g: automatic remote sync is disabled pending verification; manual Sync
  Now remains available. T48c runtime compaction and recovery are accepted as
  working well enough for this release.
- Release formatting, TypeScript, production build, and `git diff --check`
  passed; the release-preparation test suite was not run.
- Remaining follow-ups: verify auto-sync before re-enabling it; T24a search
  scope and compaction pairing coverage remain tracked separately.

### 2026-09-22 19:06 IST — sync storage-safety repair and recovery ✅

- 3ae26c4 added hydration diagnostics; 7291665 prevents positive-count empty
  JSONL overwrites, partial-index truncation, and silent retention deletion.
- Remote WebDAV evidence: 207 session files, zero empty; repaired device build
  recovered 202 sessions download-only with no errors.
- Verification: 67 files / 571 tests, TypeScript, and production build pass.
- T24/T42 session recovery is accepted. Remaining sync work: conflict-choice
  UX, plugin-data rebuild, T24a search scope, and a future Chat/Plugin Health
  Settings surface.

### 2026-09-22 16:33 IST — cross-device sync reconciliation shipped ✅

- T42/T58/T24 follow-up source work is pushed through `4ce4b07`: titles and
  counters, deletion planning, download-only counts, rebuild-index feedback,
  plain metadata manifest, batched persistence, visible post-download stages,
  timer reset, and downloaded-chat hydration repair.
- Verification: 67 files / 568 tests, TypeScript, production build, and
  `git diff --check` passed. Memory Bank closeout is being recorded now.
- Remaining: latest device acceptance, per-conflict decision UX, separate
  plugin-data rebuild, and T24a search scope.

### 2026-09-21 21:58 IST — mobile sync fixes verified on device ✅

- Morning: T42g follow-ups — `8fafd34` (Settings "Sync Now" shows progress modal; auto-sync stays modal-less by design), `5749148` (emitLog self-recursion → "Maximum call stack size exceeded" on every sync path; introduced by `e604eed`, fixed to `options?.onLog?.(entry)`).
- Afternoon (T24/T48b follow-ons from T42g device testing): `20ae983` hydrate retry — failed/empty first read no longer permanently marks a session hydrated (root cause of synced sessions opening empty); `f812c3f` replay image placeholder — old image parts no longer force an image-capable model on later text sends; `1fb9263` picker preview shows indexed count instead of "No messages" for unhydrated sessions.
- T42g acceptance: device verify ✅ (Deepak, 16:19 UTC — "Good. It works.").
- T66 operational note: `styles.css` is generated (`scripts/concat-styles.mjs` from `styles/_*.css`) — hand-appended CSS is clobbered every build; T42g styles correctly relocated to `styles/_sync.css` (working tree, uncommitted, not Cloudy's).
- Verification: ChatStorage 12/12, picker 2/2, tsc + esbuild green; pushed `5749148..1fb9263`.
- Next: v1.6.0 release; `latest-dev` build from main is Deepak's call (would pick up the uncommitted CSS). T24a ⏸️ unchanged.

### 2026-09-19 23:05 IST — T71/T24/T11 perf PR merged to main ✅ (PR #8)

- 23 commits on `perf/chat-scroll-settings-lag` → merged `c83e593`
  (22:52 IST); CI green (2 builds + prettier); suite 517/517, tsc clean.
- **T71 ✅** chat scroll perf + streaming follow: memoized rows,
  `content-visibility`, debounced persistence, follow-scroll with scroll-up
  interrupt, mention pills root-cause fix, send-scroll restore race fix.
- **T24 ✅ 2026-09-19 addendum** — index-only startup: boot from
  `sessions/index.json` (~57ms device, was 8.9s), lazy hydration, hard save
  guard; codex wave-2/3 hardening (`peekSessionMessages` copy/export,
  draft-bucket dedup, hydration-guard preservation, scroll restore after
  lazy fill).
- **T11 ✅** event logging + startup phase timings (`0bcaf61`, `c87189a`,
  `01a941c`) — enabled the 8.9s → 57ms diagnosis.
- Device-verified by Deepak. Process lesson: PR work at high context on
  Kimi degraded into a 17× tool-call read loop (38 min silence, same
  pattern as 2026-08-23) — wrap such work in shorter sessions.
- **Next:** cut v1.6.0 (version bump, tag, release notes). Pending Deepak
  decision: **T24a** global-search scope over index-only sessions
  (hydrate-on-search / disk search / scope note).

### 2026-09-19 03:55 IST — T39 git integration delivery complete ✅

- T39a ✅ `a5186ef` — provider JSON schemas now normalize through
  `toModelInputSchema()` before reaching the AI SDK `tool()`; this killed the
  `TypeError: t is not a function` crash on provider-tool registration.
- T38 ❌ CANCELLED — AI-authored approval-policy framework Deepak never
  requested; reverted to `f7db24a`, design doc deleted, honest record in the
  task file. The existing auto-execute toggle is the only gate.
- T39b ✅ — obsidian-git `2e4f1d9` shipped git.stage/commit/pull/push with
  snapshot-cache invalidation; obsidian-ai `19f1a37` registered the write
  tools (read-only hard-block removed); `5286706` dropped the stale
  "8 read only tools" settings label.
- T61 debug.log hygiene ✅ — `63f0169` scoped debug.log to the plugin's own
  bundle and dropped stream-chunk spam.
- Verification: 492/492 tests, tsc clean, 17/17 cross-repo smoke checks.
- Standing lesson recorded: when Deepak says "no," pin down exactly what
  "that" is before acting or recording.
- Next: T44a references/citations fallback (CrossRef blocked from Vercel
  egress — OpenAlex/DataCite); arxivite duplicate-pair cleanup is tracked in
  that repo. T48 acceptance gaps remain as previously documented.

### 2026-09-10 — T48 compaction acceptance and debug-history closeout ✅

- Runtime testing confirmed compaction recovery, persisted in-chat notices
  after reload, and separate plugin/OpenRouter cumulative usage totals.
- The final source fix `4e6c0ff` makes `!debug history` use the same bounded,
  compaction-aware model-history projection as normal requests.
- Full verification passed: 58 test files / 488 tests, TypeScript, production
  build, formatting, and diff checks; `main` matches `origin/main`.
- Remaining T48 work is limited to explicitly open pairing, attachment-aware
  accounting, cancellation/preflight, isolation, and provider-parity gates.

### 2026-09-10 — T48 fidelity implementation and diagnostic follow-up 🔄

- `08e8ad1` catalogs omitted tool results and supports bounded exact
  `read_tool_result` retrieval; `c8a983f` persists compaction provenance.
- `de24b0a` keeps dev release assets/body publication alive after a rolling-tag
  move failure. Run `34401737218` succeeded, but the remote `latest-dev` tag is
  still `08e8ad1` while the release asset/body advertise `de24b0a`.
- The seven-phase test is **PARTIAL PASS**. It did not validate runtime
  semantic compaction or plugin reload persistence.
- Current bugs are context-item state leakage between new chats and late abort
  controller creation during oversized context resolution.
- Next actions: add session-isolation and cancellation/preflight tests, then
  repeat compaction with low thresholds and verify reload metadata reuse.

### 2026-09-09 — Tool-context optimization investigation ✅

- Consolidated the full tool-calling/context investigation and controlled
  production telemetry in `sessions/2026-09-09-tool-context-optimization-investigation.md`.
- Same-model `gpt-oss-120b` evidence isolates large tool-result replay as the
  first confirmed optimization target: 7,272 input tokens for the baseline and
  small-result continuation versus 9,402 after a 2,000-token result.
- Tool-schema estimates remain approximately 3,400–3,500 tokens per request,
  including a no-tool run. Native multi-call preservation and aggregate usage
  reconciliation are verified.
- T48a non-zero request-budget/long-history behavior, exact result retrieval,
  provider cache attribution, and OpenResponses per-step telemetry remain open.

### 2026-09-09 — T48b native multi-call replay fix ✅

- Implemented the first fidelity-horizon code slice under T48/T48b.
- Native `AgentLoop` now collects every tool call emitted in one model step,
  executes them in order, and sends matching ordered tool results on the next
  continuation.
- Added regression coverage for callback order, execution order, and paired
  call/result IDs. Full suite: 53 test files / 455 tests; TypeScript,
  production build, formatting, and diff checks pass.
- Exact historical retrieval, per-iteration provider parity, compaction
  provenance, and usage reconciliation remain open.

### 2026-09-09 — T61 settings-tool coverage expansion ✅

- Extended the Developer-mode `update_setting` allow-list to include the
  request-budget, compaction, tool-replay, and Debug Mode/Diagnostics settings,
  including nested telemetry flags.
- Kept provider profiles, credentials, paths, and `maxAgentSteps` protected;
  corrected `messageHistory` boolean validation and marked setting updates as
  local writes for target locking.
- Added unit and ToolExecutor integration coverage. Focused settings tests
  pass; full suite and build verification remain to be run before closeout.

### 2026-09-09 — T48 tool-context fidelity analysis 🔄

- Audited `Downloads/Duplicate_Adjective_Category_Search.json` as conversation
  data, confirming that T48 remains the single context-handling umbrella.
- Recorded the fidelity horizon under T48 and T48a–d: lossless stored history,
  bounded model replay, stable tool-result references, and exact retrieval on
  demand. T62a remains the agent-retention decision record.
- Measured 486,550 provider-reported tokens, 132,492 saved-message estimates,
  and a 176,298-character `read_note` result; these categories must not be
  combined as one usage metric.
- No source code changed. Next implementation work is exact retrieval,
  per-iteration budgeting/usage accounting, and fidelity-weighted validation.
- Session record: `sessions/2026-09-09-tool-context-fidelity-analysis.md`.

### 2026-09-09 — T34 Settings and export follow-up ✅

- Completed the full Settings UI audit and follow-up from the long-context and
  export discussion. The work is recorded under the existing T34 umbrella; no
  new Settings task or subtask was needed.
- The final pushed implementation adds prominent settings search, persisted
  advanced visibility, local Debug Mode with an in-chat indicator, selected
  export telemetry, and the unified `serializeChatExport()` entry point.
- Mixed sections now end with independently collapsible Advanced settings
  groups. Asterisk markers remain; Debug Mode and Diagnostics are whole
  advanced sections, Sync Components is normal, Developer mode belongs to
  Agent Tools, and Clear all chat history belongs to Backup & Restore.
- The Settings hero and PDF Extraction layout were made more compact and
  responsive. User-confirmed expanded/collapsed views are stored in
  `assets/T34-settings-advanced-expanded-2026-09-09.jpg` and
  `assets/T34-settings-advanced-collapsed-2026-09-09.jpg`.
- Commits `fd6191e` through `5e978af` are pushed. Final verification passes
  53 test files / 454 tests, TypeScript, production build, and diff checks.
- The Minimum / Normal / Enhanced metadata preset and additional running
  summary changes remain future design work. Debug telemetry is local and
  export-only, separate from the disabled network telemetry task T51.

### 2026-09-09 — Release and acceptance record cleanup ✅

- `1.5.0` is published from `4a751b6`; the exact remote tag and branch were
  verified after the release tag was recreated following the remote rebase.
- The two Community scanner findings in `SettingsTab.ts` were fixed and the
  corrected tag was pushed. T8b remains open only for confirmation that the
  queued scan is clear.
- User-confirmed real-provider acceptance and Android Settings card-width
  behavior are no longer open blockers; T46 and T66 records were updated.
- Onboarding mockup work remains exploratory and deferred under T12.

### 2026-09-02 — T70 complete ✅

- T70 is complete in `72bf9f1`. The active tab now drives the restored
  provider/model identity, including legacy-chat model fallback and explicit
  per-chat overrides.
- Recents are a shared ten-entry history per provider, migrated from the old
  profile-keyed format. Available-model caches remain profile-specific.
- User verified toolbar appearance, tab/model restoration, shared Recents,
  search, and dropdown layering in the live Obsidian runtime.
- Final validation: 52 test files / 451 tests, TypeScript, production build,
  formatting, and diff checks passed. No known blockers remain.

### 2026-09-02 — T70 recent-model follow-up

- Increased recent models from 5 to 10 per provider.
- Tab activation now records each active profile's resolved model in the shared
  provider Recents list,
  including models restored from older chat history. Resolution uses session
  profile IDs and avoids the transient previous-tab UI selection.
- Added shared helper/tests; focused and full checks passed before commit.

### 2026-09-02 — T70 implementation checkpoint

- Implemented the active-tab model restoration fix. `ChatApp` now resolves
  model identity using session override, latest applicable assistant
  `modelName`, then profile default, and shares that resolved profile with the
  picker, active chip, and turn execution.
- Added agent-scoped history handling and persisted `modelName` for new group
  responses. Standardized the model picker trigger with the toolbar button
  class and added resolver/picker regression tests.
- Checkpoint validation passed: 51 test files / 446 tests, TypeScript,
  production build, package build, and `git diff --check`; live Obsidian
  verification was completed in the final closeout above.

### 2026-09-02 — T70 active-chat model identity planning 🔄

Created T70 and its canonical implementation note after reviewing the model
switcher work through `8d9456c`. The active chat tab will own one effective
provider/model identity: session override, last assistant model for legacy
sessions, then profile default. The picker, active chip, and turn execution
must consume that same resolved value. The picker remains a standard-size
icon/count control; the chip owns the visible provider/model presentation.

This is intentionally one task, not a new subtask family. T35 and T36 remain
completed historical foundations. Source implementation and runtime validation
are still pending.

### 2026-08-31 — T69 external service authentication planning 🔄

Created T69 as the umbrella for authenticating with external AI and coding
services, with T69a for Codex / ChatGPT subscription authentication and T69b
for Claude Code. Added the shared implementation document
`implementation-details/external-service-authentication.md`.

T39 remains focused on peer Obsidian-plugin integrations. Codex now has two
implementation options: a maintainable desktop adapter around the supported
local `codex app-server`, and an experimental mobile adapter using device-flow
OAuth plus direct HTTP. Public source from Chatting with AI shows that the
mobile approach is feasible. Claude Code still needs its own authentication
review before an implementation path is selected.

### 2026-08-31 — T16 umbrella and group-chat follow-ups 🔄

T16 is retained as the umbrella for multi-agent group chat. Created T16a for
bounded selective working context/shared tool facts and T16b for stable agent
handles and unified `@` resolution. T16a/T16b are design-stage follow-ups;
implementation and acceptance remain open.

### 2026-08-30 — Multi-agent sequential orchestration fixes ✅

Recorded in `sessions/2026-08-30-multi-agent-orchestration-fixes.md` and the
multi-user/agent architecture guide. Sequential dispatch now feeds prior
agent responses into later-agent context. `sanitizeAgentOutput()` removes
attribution echoes, truncates over-generated responses at another-agent
boundaries, and sanitizes returned/displayed/copied text. Commits `81ece43`,
`8a7425b`, and `343c303` are pushed. The commits report clean builds and no
regressions; dedicated multi-agent tests and real-provider acceptance remain
open.

### 2026-08-30 — T66 CSS refactoring handoff 🔄

Recorded the completed T66 stylesheet architecture work in
`implementation-details/T66-stylesheet-architecture.md` and reconciled the
selector inventory with the implementation. The monolithic stylesheet is now
split into six ordered partials, regenerated by `scripts/concat-styles.mjs`
from the `prebuild` hook, with the root `styles.css` artifact still tracked.
Verified cleanup includes the duplicate focus/sync declarations and the
unsupported agent-color `attr()` replacement. Commits `1276a0a`, `c242d02`,
`5e22110`, `0d6a035`, and `eff9f38` are pushed on `main`; serial verification
passes 48 test files / 433 tests, TypeScript, build, package, and
`git diff --check`. The Android Settings card-width issue remains unresolved;
the next session should use live DOM/computed-style inspection, and should
review `.wide-text-settings` alignment before another CSS change.

### 2026-08-30 — T67 documentation closeout

The three storage boundaries from the 2026-08-30 sessions are now present in
the checkout and recorded in T67. The current full suite passes 48 test files
and 433 tests. TypeScript, the production build, and `git diff --check` pass.
The source changes are pushed at `fa35c12`. These Memory Bank updates are
currently local. Prettier still reports issues in 28 files, including the four
files from the latest storage extraction.

### 2026-08-30 — T67 boundary 3 complete: plugin-data sync extracted ✅

Extracted `syncPluginData`, `serializePluginData`, `deserializePluginData`,
and `openRemoteStorageSettings` from `storage.ts` into
`src/lifecycle/pluginDataSync.ts`. `storage.ts` now owns initialization,
migration, session-end intelligence, and cleanup only (~200 lines).

Added 11 focused characterization tests in
`src/lifecycle/__tests__/pluginDataSync.test.ts` covering component
filtering, dry-run mode, success/failure/conflict translation, error
handling, default direction from settings, and serialization roundtrip.

Full verification: 29 tests across lifecycle tests, TypeScript, production
build. Commit: `56422f1`.

### 2026-08-30 — Storage and turn-lifecycle refactoring started 🔄

Extracted settings/chat persistence into `src/lifecycle/persistence.ts` and
user/tool action handling into `src/agent/turnActions.ts`. Extracted sync
orchestration (`initSyncEngine`, `triggerSync`, `rebuildSyncIndex`,
`cancelSync`) into `src/lifecycle/sync.ts`. `storage.ts` now owns
initialization, plugin-data sync, session-end intelligence, and cleanup only.

Added 18 focused characterization tests in
`src/lifecycle/__tests__/persistence.test.ts` covering settings load/save
guards, WebDAV password handling, rolling backup creation, chat-data write
queuing, auto-sync debouncing, and legacy key stripping for jsonl format.
At this stage, the focused persistence work and source changes were complete;
later sessions completed the production build and remote push.

### 2026-08-30 — T65 zero-budget boundary fixed ✅

`ThreeTierMemoryStore.getSystemPromptContext(0)` now returns no memory
context, so an identity budget consumed by the persona cannot accidentally
inject the entire core tier. Added focused regression coverage. The local
suite now passes 46 test files / 404 tests; TypeScript and the production
build remain green. T65's migration-event audit and versioned upgrade
contract are still open.

### 2026-08-30 — Overall code review and stylesheet task recorded 🔄

Recorded the read-only monolithic-files audit at
`implementation-details/monolithic-files-audit-2026-08-30.md` against
`579252b`. The reassessment confirms `storage.ts` as a cross-domain
coordinator and keeps `turnLifecycle.ts` behind the existing model-history
reassessment gate. Created T66 for separately owned CSS architecture and
cleanup; stylesheet implementation remains last. No production source was
changed.

### 2026-08-30 — T65 implementation closeout 🔄

Completed the main T65 implementation: tiered CRUD and prompt integration,
curation tools, ranked archive search, session-end staged evaluation, bounded
legacy backup cleanup with configurable retention, and persisted memory
metadata. Verification remains green at 403 tests and production build.
Remaining follow-up is a formal migration-event audit/version upgrade contract.

Commits: `bbc25bd`, `8f82c7a`, `c03ad8c`, `747caad`, `605633c`.

*Last Updated: 2026-08-30 01:07:32 IST*

### 2026-08-30 — T34 settings/runtime follow-up ✅

Completed and pushed the settings UX and runtime fixes: search navigation,
API-key reveal/copy, slider values, heading consistency, Custom Commands layout,
persistent collapsible sections, runtime manifest lookup, and deferred sync
initialization. Verification: 46 test files / 403 tests and production build.
Commit: `887480b`.

### 2026-08-29 — T65: Three-tier memory system (late evening) 🔄

Implemented the three-tier memory architecture (core/staged/archive) with
score-based auto-curation. Core tier (50-200 entries) feeds the system prompt.
Staged tier holds new memories awaiting evaluation. Archive tier is search-only.

Key commits: `e32f8da` (budget wiring), `5367ea0` (nested settings),
`f536c5b` (plugin info), `39c7f33` (ThreeTierMemoryStore),
`f84323e` (memoryCoreSize UI).

Next: Wire `ThreeTierMemoryStore` into `buildSystemPrompt()`, add agent
curation tools (`evaluate_staged`, `cull_core`), implement TF-IDF index for
archive search, add auto-curation hooks.

### 2026-08-29 — T64d, T26: Live token validation and agentic-memory audit

The agentic-memory review found that the flat persistent memory foundation is
implemented: `MemoryStore`, persona loading, CRUD/search tools, audit logging,
duplicate pruning, optional session-end summarization, and explicit
`search_past_sessions` are present in source. The T26 record had stale wording
that treated some of these as entirely missing; it now distinguishes
implemented, unverified, and future work.

The clearest small follow-up is wiring the editable
`identityContextBudget` setting into `buildSystemPrompt()`. The hot/cold
`core.json` / `archive.json` architecture, ranked search, automatic memory
curation, proactive memory, phrase-based past-session injection, and peer
plugin bridges remain deferred design work. No source code changed in this
audit.

### 2026-08-29 — T64d expanded live token validation ✅

This separate session recorded the live benchmark run against OpenRouter with
`openai/gpt-4o-mini`. The expanded run completed 20 requests across four
fixtures and five strategies, including the missing deterministic compaction
projection. Provider-reported prompt usage was lower than the local estimate
in 18 requests; the average difference was -54.7%, ranging from -98.88% to
+18.54%. Provider-reported benchmark cost was $0.00628440.

T64d is complete with the per-request results, cost evidence, and
recommendation. Do not apply one global correction to `estimateTokens()` yet.
T48d should prefer provider usage when available and label local values as
estimates otherwise. The benchmark validates the compaction payload projection,
not the separate production summary-generation request. T46
provider-switching acceptance was not tested by this fixture run.

### 2026-08-29 — T62a automatic agent-mode preservation ✅

The selected automatic agent-mode preservation policy is implemented.
`src/context/modelHistory.ts` is now the shared
entry point for model-facing history: it applies replay mode, checks tool
pairing, applies the request budget, and returns the messages sent to the
model. Agent turns automatically use preserve mode; normal chat keeps its
configured setting.

`TurnLifecycle`, `AgentLoop`, and `OpenResponsesLoop` now use the shared
history path or its continuation helpers. The saved transcript is unchanged.
Verification passed: 45 test files / 381 tests, TypeScript, formatting, and
the production bundle. Full provider acceptance, pairing through compaction,
and exact historical retrieval remain open.

### 2026-08-29 — Fresh architecture review and implementation plan

The fresh read-only review examined the post-refactor source at `63bce58`; the
dated reports are archived under `memory-bank/architecture-reviews/`. The
documentation archive is now on `main` and `origin/main` at `a08430b`. The
four review targets are now small coordinators or adapters:
`ToolExecutor.ts` is 326 lines, `useMessageActions.ts` is 220 lines,
`api.ts` is 363 lines, and `main.ts` is 228 lines. The extracted handler,
turn, provider, history, streaming, registration, event, and storage modules
are present.

T46a is complete. T46 remains active only for provider-switching and real-
provider runtime acceptance. The review's non-blocking cleanup items remain:
the long executor setup, the temporary `__ambiguous` file property, the late
cancellation check, pagination documentation, and a few `any` casts.
`ChatApp.tsx` remains about 1,023 lines but is still treated as a composition
layer rather than a new T46 extraction target.

T48b/T48c local work is recorded in commit `b49ad7d`: shared tool replay
serialization, pairing checks, compaction response validation, source IDs,
derived-summary marking, and the T64b retention sweep. T64b is complete.
Exact historical retrieval, an inspectable compaction record, and provider or
plugin acceptance remain open.

Current plan: consolidate model-history policy behind one model-ready history
boundary under T48/T48a/T48b/T48c/T62a, then reassess whether `TurnLifecycle`
needs another extraction. Capability-construction cleanup remains with
T60/T60a. At that time, sync decomposition remained deferred; it was later
completed under T67. No new task or subtask was created.

### 2026-08-29 — T61 self-settings integration acceptance ✅

Completed T61. Added end-to-end tests through `ToolExecutor` covering
sanitized settings reads, the Developer mode gate, valid updates, automatic
saving, audit records, invalid values, and immutable keys.

- Full verification passed: 44 test files / 373 tests, TypeScript, formatting,
  and the production build.
- Developer mode remains the user-controlled gate; no separate confirmation
  prompt was added.

### 2026-08-29 — T60a/T60c safety and registry completion ✅

Completed both requested architecture-review follow-ups.

- T60a now uses the resolved tool descriptors for group-chat prompts and the
  pending approval card. Provider names, titles, risk, and preview styles come
  from the same descriptor captured for the pending call.
- Provider enablement and read-only availability are resolved through the
  shared registry filter. Native, OpenResponses, group-chat, and approval
  paths use the same resolved definitions.
- T60c now limits batch reads to eight at a time, serializes conflicting
  mutations by normalized target, and returns a content fingerprint from
  `read_note` for optional stale-write checks.
- Full verification passed: 43 test files / 369 tests and TypeScript.
- T46 remains active only for provider-switching and real-provider acceptance;
  the user confirmed that its tests pass.

### 2026-08-29 — Memory Bank task registry cleanup ✅

Reconciled `memory-bank/tasks.md` with the individual task records after the
2026-08-29 pull and review.

- Moved completed tasks out of the active table, including T8, T8a, T13b, T44,
  T46a, T49, T55, T56, T57a–T57c, T58a–T58c, T60b, T60d, T60f, and T62.
- Kept T46 active only for provider-switching and real-provider acceptance.
- Recorded T61 as in progress: the implementation exists, but integration
  tests and final acceptance are still open.
- Preserved T60e and T18a as paused tasks and corrected the registry totals.
- No source code was changed.

### 2026-08-28 — T13b: Tool Call Result Display Consistency ✅

Fixed `ToolCallNotification.tsx` to show meaningful detail for all 18 built-in
tools instead of generic `"completed successfully"` text.

**Implementation:**
- Added explicit `web_search` rendering with result count header
- `search_note_content` shares matches table rendering with `search_notes`
- Generic fallback chain: `content` → `path` → `matches` → success
- All future tools returning these fields auto-render without code changes

**Commits:**
- `abde5df` — `(fix)T13b: Add smart tool result display, fix auto-sync toggle`
- `84b4ad9` — `(fix)T13b: Enhance tool result display + document exact behavior`

**Reference:** `memory-bank/implementation-details/agentic-tool-calling.md` → "Tool Call Notification Display — T13b"

### 2026-08-28 — Mastra SDK Evaluation 📋

Evaluated Mastra (by Vercel team) as alternative to Vercel AI SDK for workflow
orchestration with human-in-the-loop approval.

**Key features:** `suspend()`/`resume()`, state snapshots, type-safe workflows
**Verdict:** Not migrating. Current `PendingToolCard` + manual loop achieves
the same pattern — just with more code. Revisit if workflow complexity grows
(multi-agent, branching, persistent state).

**Key insight:** Streaming "chunkiness" with Kimi/Gemini is provider-level
behavior (server-side buffering), not fixable by switching SDKs.

**Reference:** `memory-bank/implementation-details/ai-sdk-migration.md` → "Future Alternatives: Mastra"

### 2026-08-28 — T41 v1.4.1 Community Review Fixes

Released v1.4.1 to fix blocking Obsidian Community Review errors:
- `no-unsupported-api`: Replaced `app.loadLocalStorage/saveLocalStorage` with browser `localStorage`
- `no-static-styles-assignment`: Refactored ~49 inline styles to CSS classes
- Fixed release tag from `v1.4.1` to `1.4.1` (Obsidian requires exact match with manifest version)
- Review status: ✅ Passed

### 2026-08-28 — T46/T46a review closeout and merge

PR #7 (`T46: Reconcile orchestration decomposition`) was merged into `main`
as `975bb7e`. Review follow-ups routed agent-provider slash commands through
`runChatTurn()`, reused the turn `ToolExecutor` across manual approvals, and
formatted `turnLifecycle.ts`.

Added regression coverage for the slash-command route and approval-resume
executor reuse. Verification passed with 42 test files / 363 tests,
TypeScript, the production build, the changed-file Prettier check, and
`git diff --check`. Provider-switching and real-provider acceptance remain
runtime gates for T46.

### 2026-08-27 — T46/T46a reconciliation

The reconciliation branch keeps the main-branch `TurnLifecycle`, `api.ts`, and
`main.ts` decompositions and integrates the feature branch's decomposed
`ToolExecutor`, resolved registry, `ChatTurnCoordinator`, and `ChatTurnOutput`.
`useMessageActions.ts` is 217 lines; `ToolExecutor.ts` is 292 lines;
`api.ts` is 363 lines; and `main.ts` is 226 lines.

Fresh verification passed: 43 test files / 362 tests, TypeScript, and the
production build. Provider-switching and real-provider acceptance remain
runtime gates. The reconciliation branch was subsequently merged into `main`.

### 2026-08-27 — T46a turn output extraction

Added `ChatTurnOutput.ts` to collect text, tool calls, tool results, and
content parts without React or Obsidian services. The hook still owns visible
streaming updates, interruption display, and approval prompts.

`useMessageActions.ts` is now 1,252 lines. Verification passed: 43 test files,
362 tests, TypeScript, and the production build. The next boundary is the
remaining UI callback and approval lifecycle code; `api.ts` and `main.ts`
remain later phases.

### 2026-08-27 — T46a turn persistence extraction

Added `ChatTurnPersistence.ts` and moved completed assistant-message creation
and session-message updates out of the hook. `useMessageActions.ts` is now
1,302 lines. The hook still owns UI-specific interruption display, approval
state, and runtime cleanup.

Verification remains green: 42 test files, 360 tests, TypeScript, and the
production build. The next boundary is the remaining UI callback and approval
lifecycle work; `api.ts` and `main.ts` remain later phases.

### 2026-08-27 — T46a request preparation extraction

Added `src/agent/ChatTurnRequest.ts` on the architecture branch. It now owns
system-prompt creation, tool-history projection, request budgeting, attachment
message assembly, and the final model-message list. The hook supplies inputs
and keeps UI updates and persistence.

`useMessageActions.ts` is now 1,305 lines. Focused tests, the full 359-test
suite, TypeScript, and the production build pass. The next T46a work is to
move the remaining turn callbacks and persistence boundary out of the hook.

### 2026-08-27 — T46 capability domains split

The next T46 slice is complete on `feat/t46-architecture-decomposition`.
The temporary `ToolHandlers.ts` grouping has been replaced with separate
modules for note, bulk, discovery, vault, web, memory, session, and settings
work. `ToolHandlerContext.ts` supplies the shared Obsidian services.

`ToolExecutor.ts` is now 292 lines. Focused tool/provider tests, the full
359-test suite, TypeScript, and the production build all pass. The next step is
the T46a request-lifecycle extraction; `api.ts` and `main.ts` remain later
phases.

### 2026-08-27 — T46/T46a implementation branch

Implementation is in progress on `feat/t46-architecture-decomposition`, based
on `a15c47646e1141239b269c8f608331889b1b32df`.

- `ToolExecutor.ts` is now 265 lines and delegates to the resolved registry.
- `ToolResolver.ts` and note handlers own path lookup and note changes.
- `ToolHandlers.ts` temporarily contains the remaining capability areas and is
  the next physical split.
- `ChatTurnCoordinator.ts` runs native and OpenResponses turns through one
  React-independent entry point.
- Prompt and OpenResponses tools use the same resolved definitions as
  execution.
- Verification: 41 test files, 359 tests, TypeScript, production build, and
  focused coordinator/hook tests pass.

The hook remains 1,350 lines and still owns request preparation, history,
persistence, and approval state. `api.ts` and `main.ts` remain future phases.

### 2026-08-27 — T64b Experiment Run: Message Window Simulation

Added `maxContextMessages` simulation to harness and ran against grammar migration
fixture (real session JSON, 13 assistant turns).

**Results** (tiktoken estimator):

| MsgCap | Mode | ToolTok | Total | Peak | vs Unlimited |
|--------|------|---------|-------|------|-------------|
| ∞ | preserve | 64000 | 146,747 | 23,450 | — |
| 10 | preserve | 64000 | 85,110 | 11,217 | **-42%** |
| 10 | preserve | 4000 | 76,510 | 10,708 | -41% |
| 10 | elide | 4000 | 6,868 | 803 | -95% |

**Conclusion**: `maxContextMessages: 10` is the dominant token-reduction mechanism
for this workload. The `maxToolResultTokens` threshold matters only in preserve
mode (11% difference between 4000 and 64000). The T64a bug (preserve still
truncates at the threshold) has small impact at 64000.

**For T62a**: Data supports auto-preserve for agent mode — with a 10-message
cap, preserve mode stays bounded at ~85K total tokens, making the "cost" of
full retention acceptable.

---

### 2026-08-27 — Architecture Modularity Review and Refactoring Plan

The read-only architecture review and file-size scan identified responsibility
concentration, not merely large files. Current primary candidates are
`ToolExecutor.ts` (2,159 lines), `useMessageActions.ts` (1,533), `main.ts`
(1,785), and `api.ts` (765). `ChatApp.tsx` is 1,029 lines but remains mostly
a composition layer after T22.

Durable ownership is now recorded as follows:

- T60/T60a own capability semantics, resolved availability, and execution
  pipeline; T46 owns their physical decomposition.
- T46a owns the proposed extraction of a testable chat-turn coordinator from
  `useMessageActions.ts`.
- T48b/T48c/T62a own model-history representation, compaction/retrieval, and
  elision policy; T64a-T64d provide benchmark evidence for the decision.
- Sync decomposition remains speculative and no new sync task is created.

Implementation order: complete T60a ownership/projection work, decompose
`ToolExecutor.ts`, select and consolidate model-history policy using T64b,
extract the T46a turn coordinator, then reassess `api.ts` and `main.ts`.

### 2026-08-27 — T64: Experiment Framework Design Complete

**Current focus:** Implementing T64 benchmark experiment framework.

Experiment framework designed with 7 experiments to determine optimal context
optimization settings. Priority order:
1. **T64b** — Preserve mode content retention (addresses active T62a bug)
2. **T64a** — Pareto frontier sweep (most actionable config data)
3. **T64c** — Fidelity-weighted scoring (quality-aware rankings)
4. **T64d** — Live estimator validation (costs money, deferred)

**Next step:** Implement harness extensions for parameterized strategies and
fidelity metrics, then run Experiment 2 (preserve retention).

---

### 2026-08-26 — T62 Elision Regression Discovered

**Critical UX issue:** Default `"elide"` mode breaks multi-turn agent workflows.

When the agent calls `read_note` and gets 22k chars of content, the next turn's
history replay shows `[22749 chars, elided]` — the agent cannot see the content
it just read. This makes it impossible to do multi-step analysis, pattern
extraction, or any work that builds on previously retrieved information.

**Root cause:** T62 was designed for token reduction in user-facing chat replay,
not agentic workflows where the agent needs to retain tool result context across
turns.

**Workaround:** Switch `toolHistoryMode` to `"preserve"` in Settings → Chat Defaults.

**Fix needed:** Options include smarter elision (summaries instead of `[elided]`),
agent-mode bypass, lazy loading, per-session toggle, and per-file/pin control.
**Follow-up task created:** T62a (see `tasks/T62a.md`) with 6 candidate solutions
and open questions.

### 2026-08-26 — T64: Context Optimization Benchmark Harness planned

Created standalone top-level task T64 for a benchmark harness that measures
and optimizes token usage without requiring the Obsidian runtime. The harness
is deliberately cross-cutting (serves T48, T48a, T48d, T6a, T60d) and
standalone rather than a T48 subtask to keep boundaries clean.

**Level 1** (no API calls): reconstructs model-facing history from session
fixtures using the same `buildBudgetedHistory` / `buildHistoryWithTools` code
paths as the plugin. Tests sliding window, tool eliding, compaction, budget
caps, and deduplication strategies.

**Level 2** (optional, live API): replays fixtures through real provider calls
to validate estimate accuracy against provider-reported usage.

Updated: T48c.md (diagnostic path → T64), T48a.md (provider-window discovery
→ T64), T48d.md (ground-truth measurements → T64), tasks.md (+T64 entry).
New files: `tasks/T64.md`, `implementation-details/context-benchmark-harness.md`.

T60a/T60c/T60d implementation and review fixes are on the feature branch;
T60f pagination is complete. Live testing succeeded for note and session list
pagination. The project passes 37 test files / 320 tests, TypeScript, and the
production build. T60a and T60c retain incomplete criteria; the native AI SDK
loop's cumulative context resend remains a separate follow-up.

### 2026-08-26 — T60f Result Pagination Plan

The tool inventory found nine result-limited built-in tools without a reliable
next-batch mechanism. T60f now owns bounded pagination and continuations,
separately from T60d's token-efficient search defaults. No source changes have
been made for T60f.

### 2026-08-25 — T60e/T15 Provider-Adaptive Streaming Plan

The current `b56f806` runtime streams visible text but delays tool-call UI
callbacks until a response step ends, hides reasoning deltas, and does not
surface partial tool arguments. A separate-branch follow-up was approved:
`feat/t60e-provider-adaptive-streaming-ui`.

T60e owns the provider-neutral event/lifecycle contract across AI SDK and
OpenResponses; T15 owns the visual progress states and provisional tool cards;
T60c owns complete-argument validation and execution hardening. No source code
has changed for this plan.

### 2026-08-25 — Runtime Finding: search_note_content Performance Issue

During T60b fix validation, user ran the same prompt that caused the original
500k-token incident. The agent now correctly uses `search_note_content` instead
of 17 sequential `search_notes` calls, but the tool itself is too slow for large
vaults:

**Problem:** `search_note_content` is **O(n) over all markdown files** with:
- No persistent index — reads and scans every file every time
- No early termination — continues scanning after finding enough matches
- Sequential I/O — single-threaded file reads
- No timeout — can block for 10+ seconds on 800+ file vaults

**Behavior observed:** Agent calls `search_note_content` repeatedly with no
visible result (each call takes too long), likely causing overlapping scans.

**Code location:** `ToolExecutor.ts:searchNoteContent()` — the loop has no
`break` when `limit` matches are found, and no cap on files scanned.

**This is separate from T60b** — the protocol fix works, but the tool has a
latency/timeout issue. Validates the need for T60d and adds performance as a
dimension.

**No source changes made yet** — user requested diagnosis only.

---

### 2026-08-25 — T60b OpenResponses loop bug diagnosis

- Verified 3 protocol bugs in the OpenResponses loop that cause unbounded token
growth during multi-step tool chains:
  1. **Duplicate input submission:** `streamAgentResponse({ input, tools })` is
     inside the `while` loop, resubmitting the full conversation on every tool
     round (direct cause of 500k-token incident)
  2. **Discarded continuation ID:** `previousResponseId` accepted by
     `continueWithToolResult()` but never serialized to request body;
     continuations are sent as stateless requests
  3. **Continuation handler gap:** Post-continuation stream only handles
     text/finish/error, not function_call/function_call_done — multi-round
     chains fall back to broken outer loop
- Minimal fix spec ready: move initial request outside loop, store response_id,
  use continuations via `previous_response_id`, shared handler with full event
  support
- **Implementation complete** (commit `38c352d`):
  - `AgentApiManager.ts`: Added `previousResponseId` to `AgentApiOptions`,
    serializes to `body.previous_response_id`, passes through `continueWithToolResult()`
  - `OpenResponsesLoop.ts`: Moved initial request outside loop; shared
    `consumeStream` handler with full event support; stateful continuations;
    tools preserved
  - Tests: 3 new tests covering continuation serialization, multi-round tool
    chains, and budget sharing. All 301 tests pass. Build passes.
- Impact: ~140× token reduction for multi-step chains (500k → 3.6k tokens)
- Memory-bank updated: 7 task files, 1 implementation detail doc, 1 edit chunk,
  1 new proposed task (T60d for search defaults)

### 2026-08-25 — T60 review correction and next gate

- Commit `68dc915` added a bounded T60a registry adapter and projection tests;
  it did not connect the registry to `ToolExecutor`.
- T60a remains active and incomplete. T60b and T60c remain paused.
- The first implementation step is now a failing integration test: a registry
  definition for `read_note` must execute and return the same result contract
  as the existing `ToolExecutor` path.
- The registry must retain provider metadata through execution, use one
  shared availability filter, support explicit titles, and reject unusable
  provider schemas. Tests should check behavior rather than tool counts or
  boilerplate version values.
- No additional task or design documents are needed until this integration
  gate passes.

### 2026-08-25 — T60 tool-system architecture plan

- Audited 24 built-in tools, the read-only peer-provider registry, native AI
  SDK loop, OpenResponses loop, council mode, approval UI, dispatch, prompt,
  result formatting, and focused tests.
- Created T60/T60a–c for the canonical capability registry, cross-loop
  transport parity, and validated execution boundary.
- Kept approval/audit in T38, provider lifecycle in T39a, physical
  decomposition in T46, advanced vault tools in T17, and exact historical
  retrieval in T48c.
- Created T18a for bounded web-page retrieval. No source implementation began.
- Recommended first implementation: T60a registry plus focused AI SDK and
  OpenResponses serializer tests.

### 2026-08-23 — T48c implementation validation and current boundary

- T48 implementation is merged to `main` through PR #5 as `6a205b9`.
- The merged slice provides request budgeting, bounded tool-result replay,
  semantic compaction, configurable trigger/release values, asynchronous
  summarization, and a visible completion notice.
- Live validation used trigger `8,000`, release `4,000`, and four preserved
  recent messages. The fourth turn triggered compaction and the recovery prompt
  recovered all four seeded markers and representative requirements.
- T48c remains active for diagnostic instrumentation, schema/provenance and
  tool-pair validation, repeated compaction coverage, exact historical
  retrieval, and summary inspection/persistence. T48d remains active for
  provider-aware usage reconciliation.

### 2026-08-23 — T48c compaction-strategy research

- Created `context-compaction-strategies-reference.md` as a durable survey of
  provider, framework, research, and OpenClaw approaches.
- Updated `conversation-compaction-design.md` with the selected hybrid ladder,
  structured/audited summary contract, provider extension points, and two-slice
  implementation path.
- T48c remains active; this was a documentation-only update.

### 2026-08-23 — T48 context-efficiency decomposition

- Expanded T48 from turn-count compaction to token-budgeted model context.
- Created T48a-T48d for request budgeting, bounded tool replay, rolling
  compaction, and usage reconciliation.
- Full transcript remains available to the user; model history uses a bounded
  canonical representation and compact tool-result summaries.
- T6a remains complete and supplies provider-usage accounting; T48 owns
  context construction and compaction.
- Quality guardrails approved for implementation: preserve the newest 3–5 turns
  verbatim (default 4), structure decisions/constraints/open work/tool
  outcomes, label summaries as derived context, retrieve exact older material
  on demand, and ask rather than invent when the summary is insufficient.

---

*Last Updated: 2026-08-23 01:27:43 IST*

### 2026-08-23 — T58/T58c/T58d session closeout and rebuild audit

- Completed and verified the T58d implementation slice: planning-stage
  progress, stable operation rows, latest-active shimmer, persistent
  completion progress, dry-run plugin-data planning, and chat-session rebuild
  progress with scan reuse and bounded concurrency.
- Confirmed plugin data is included in normal sync and dry-run planning and is
  shown separately from chat sessions, while the chat-session SyncIndex remains
  session-only.
- Audited the Rebuild action and recorded that it does not rebuild plugin-data
  shared state. A separate plugin-data rebuild/reconciliation phase remains
  follow-up; do not merge plugin files into the session index.
- Verification remains: 29 test files / 269 tests, TypeScript, Prettier, and
  production build passed. Focused UI/rebuild tests and live acceptance remain.
- Implementation commit `13efc4e` and documentation commit `ae79c7e` are pushed
  to `origin/main`; this closeout adds only Memory Bank documentation changes.

### 2026-08-23 — T58 task ID migration and approved progress/rebuild plan

- Restored T43 as the original Multi-User and Agent Chat task because that is
  its historical meaning in the task registry and Git history.
- Moved the integrated sync UI records to the canonical T58 namespace:
  T58, T58a, T58b, and T58c. The old T43a-c files now point to their renamed
  records so historical links remain usable.
- Created T58d to track the approved unified progress, dry-run plugin-data
  planning, stable operation rows, latest-item shimmer, persistent completion
  state, rebuild progress, conflict status, and rebuild performance work.
- No source code was changed; implementation and real-host acceptance remain
  open.

### 2026-08-23 — T58d implementation slice

- Added a shared sync progress contract with explicit planning, syncing,
  rebuilding, completion, and error phases.
- Sync planning now reports visible stages before transfers. Dry runs include
  selected plugin-data components through a read-only planner and do not write
  plugin files, shared state, retry records, or sync logs.
- Stable operation IDs update one row from active to terminal state. Only the
  latest active row receives the shimmer, and the final progress bar remains
  visible at completion.
- Rebuild reuses its first local/remote scan, reports planning and index-write
  progress, and uses bounded concurrency for independent transfers.
- Verification: TypeScript, Prettier, 269 tests across 29 files, and a
  production build passed. Focused UI/rebuild tests and real-host acceptance
  remain open.

### 2026-08-23 — T57c and provider usage reconciliation

- T57c is complete in code. Sync identity now covers vault, backend, server,
  account, remote path, and encryption identity and isolates cache, index,
  plugin-file state, and retry records.
- Durable retry records retain failed chat-session and plugin-data work with
  backoff; successful shared-state items remain skipped on later runs.
- The sync panel now includes plugin-data operations in progress and reports
  chat-session and plugin-data categories separately as complete, partial, or
  failed.
- The token discrepancy is addressed by persisting AI SDK provider usage per
  response. Usage stats no longer double-count the saved user estimate and use
  a full-request estimate for responses without provider usage.
- Verification: 29 test files / 268 tests passed, TypeScript clean, production
  build passed.
- Remaining: T57d SyncIt contract and overlap acceptance test; older raw
  plugin-file migration; live OpenRouter reconciliation still requires a real
  request because provider availability cannot be proven by local tests.

### 2026-08-22 — T57b Two-Way State, Recovery, and Deletions Implemented

- Added durable per-file shared state with encrypted remote state and local
  state persistence.
- Added explicit local, remote, both, and cancel conflict choices through a
  user-facing conflict modal.
- Added recovery copies before local replacement/deletion and conflict copies
  for keep-both.
- Added deletion tombstones carrying the prior shared checksum. Missing remote
  data without a matching tombstone is reported and left untouched.
- TypeScript passed, full build passed, and the full test suite passed: 263
  tests across 27 files.
- T57b is complete. T57c durable retries/identity, T57d SyncIt contract, and
  migration for older raw plugin files remain open.

### 2026-08-22 — T57a Shared Plugin-File Sync Implemented

- Added `PluginFileSyncManager` and routed plugin settings, memory, persona,
  audit, and usage transfers through it.
- Remote plugin files now use a versioned envelope with a checksum and shared
  encryption when enabled.
- WebDAV writes use a temporary file followed by replacement. Local downloads
  use Obsidian's atomic process operation when replacing an existing file.
- Malformed or tampered remote data is rejected without changing local data.
- In two-way mode, differing local and remote files are reported as conflicts;
  neither side is overwritten yet.
- TypeScript passed, the full build passed, and the full test suite passed:
  256 tests.
- Implementation commit: `38f9f9e`.
- T57b is now complete for remembered state, recovery, deletion records, and
  user choices.

### 2026-08-22 — T57 Plugin Data Sync Safety and SyncIt Boundary

The user approved the following direction:

- SyncIt owns whole-vault sync.
- Chat Lab keeps plugin-aware sync for its own data and must not add whole-vault
  sync.
- The existing `integrationProvider` remains an AI tool interface. A future
  `dataSyncProvider` is a separate contract.
- T57a–T57d cover the common file path, two-way conflicts and recovery,
  identity/retry/reporting, and the SyncIt integration boundary.

The Memory Bank task hierarchy is the project task record; no separate issue
tracker is configured.

### 2026-08-22 — Sync and Memory Bank Audit Corrections

The remote-storage audit found that the session-sync path is more mature than the auxiliary plugin-data path. The Memory Bank now records this boundary plainly.

- T42 remains active: the WebDAV baseline is merged, but full sync scope is not complete.
- T42a–T42e are implemented in code but remain open for acceptance checks and safety review.
- T58c is historical where T55 changed its behavior; memory, persona, audit, and usage files are now optional components.
- Auxiliary plugin files are not yet protected by every chat-session-specific
  feature; the shared plugin-file path now has encryption, checksums,
  atomic-write, conflict, recovery, and deletion protections.
- Durable retry records, complete sync identity handling, and older raw-file
  migration remain open.
- T56 is a first reorganization pass; its FileSyncManager, shared index, and component-delta work remain open.

### 2026-08-21 — T58 Subtasks Complete

All three T58 subtasks completed:

| Subtask | Issue | Status |
|---------|-------|--------|
| **T58a** | Fix rebuildSyncIndex title resolution | ✅ Complete |
| **T58b** | Add activity indicators to sync UI | ✅ Complete; T58d follow-up open |
| **T58c** | Extend sync to all plugin data | ✅ Complete |

**T58a:** Applied `titleMap` pattern from `triggerSync()` to `rebuildSyncIndex()` — eliminates "Untitled Session" by resolving titles from local cache, sync cache, then truncated ID.

**T58b:** Added CSS animations for visual feedback during sync:
- Rotating spinner in status heading (pure CSS, low CPU)
- Pulsing progress bar during active sync
- Shimmer animation on pending list items

**T58c:** Extended sync beyond chat sessions to plugin data:
- `StorageAdapter` gained `readText()` method
- `syncPluginData()` serializes settings (minus API keys) + sync index
- Auto-called after successful session sync
- Last-write-wins conflict resolution with notification

---

### 2026-08-21 — T55: Component-Level Sync Selection ✅

**Commit:** `7e0821b`

Added `SyncComponentConfig` to settings with 7 toggles controlling which data components participate in remote sync and export/import:
- Chat sessions, Plugin settings, API keys, AI Memory, Memory audit log, AI Persona, Usage stats
- New "Sync Components" settings section placed between Multi-User Sync and Remote Storage
- Export/import filter by component; remote sync respects toggles
- Usage stats computed on upload, skipped on download
- API keys excluded by default; credential fields never overwritten from remote

**Files:** `src/settings.ts`, `src/settings-sections/syncComponents.ts` (new), `src/settings-sections/SettingsTab.ts`, `src/settings-sections/exportImport.ts`, `src/main.ts`

---

### 2026-08-21 — Planned Changes (Sync/Storage/Global Reorganization) — COMPLETED as T56

All three architectural improvements implemented in commit `45917c8`:

1. **Rename "Multi-User Sync" → "Multi-User Chat Relay"** ✅
   - Settings nav and UI labels updated

2. **Unified Plugin Data Management Layer** ✅
   - `PluginDataManager` created at `src/data/PluginDataManager.ts`
   - Single source of truth for serialization/deserialization
   - Used by both export/import and remote sync

3. **Global Reorganization** ✅ (Phase 1)
   - Eliminated ~210 lines of duplicated logic across exportImport.ts and main.ts
   - Coherent `extractSettings()` / `mergeSettings()` / `redactSecrets()` pipeline
   - Foundation laid for further modularization (FileSyncManager, delta sync, etc.)

See `tasks/T56.md` for full details.

---

### 2026-08-21 — T51: Telemetry DISABLED — Obsidian Policy Block

**Finding:** Obsidian's developer policies **explicitly prohibit client-side telemetry** for plugins in the official Community Plugins directory.
- The "Kindle Highlights" plugin was **delisted** for sending telemetry to Sentry
- Even opt-in, anonymized telemetry violates this policy
- Source: [Obsidian Developer Policies](https://docs.obsidian.md/Developer+policies)

**Action:** All telemetry code removed from the plugin:
- `src/lib/telemetry.ts` — deleted
- `src/settings-sections/telemetry.ts` — deleted
- `src/main.ts` — removed first-run dialog, init, flush
- `src/settings.ts` — removed `telemetryEnabled`, `telemetryId`, `telemetryAsked`
- `src/components/ChatApp.tsx` — removed `chat_started` event logging
- `src/agent/AgentLoop.ts` — removed `tool_used` event logging

**Archive:** Complete implementation preserved in `memory-bank/implementation-details/telemetry-implementation-archived.md`

---

**Task:** T58 — Integrate Sync UI into Chat Lab
- Replaced standalone `SyncSidebarView` with integrated sync tab inside Chat Lab
- Export button becomes dropdown with Export + Sync options
- Sync opens as non-session tab (`__sync__`) with rich progress UI
- Direction control: Two-way / Upload only / Download only
- T42f superseded by T58

**Commits:**
- `dd4a989` — Phase 1: Remove 2nd sidebar
- `486cd1d` — Phase 2: Add syncDirection setting
- `570be35` — Phase 3: Export dropdown + Sync tab
- `02e1ba2` — Phase 4: ChatSyncPanel with rich progress UI

**Files created:**
- `src/components/ChatSyncPanel.tsx`

**Files modified:**
- `src/main.ts` — Removed sync sidebar, updated triggerSync with direction/callbacks
- `src/settings.ts` — Added syncDirection
- `src/components/ChatApp.tsx` — Wired ChatSyncPanel for `__sync__` tab
- `src/components/ChatTabBar.tsx` — Special tab support
- `src/components/presentational/ActionBar.tsx` — Export dropdown menu
- `src/components/ChatToolbar.tsx` — onOpenSync prop
- `styles.css` — Sync panel styles

**Files deleted:**
- `src/ui/SyncSidebarView.ts`

---

### 2026-08-19 — Session Closeout: T6a, T49, T51 Complete; T41 Intermittent Bug Fixed

**Completed today:**
- **T6a** (`161fee3`): Token counter accuracy fix with settings toggle
- **T49** (`0061937`, `966e8fe`, `c68faa9`): Settings export/import with vault-native file ops
- **T51** (`05c53c8`): Opt-in telemetry with first-run dialog
- **T41 fix** (`b582dfa`, `8ae8650`, `dc0f173`): Updater cache-busting + mobile diagnostics

**Key decisions:**
- Export/import uses vault-native operations (works on mobile + desktop)
- Telemetry endpoint at `quantumofgravity.com/telemetry` (backend TBD)
- Updater diagnostics go to `debug.log` (mobile-accessible via Settings → Diagnostics)

---

# Active Context

*Last Updated: 2026-08-19 19:44 IST*

### 2026-09-09 — Per-step request telemetry

- Added the `debugTelemetry.includeRequestBreakdown` setting, including the
  Debug Mode toggle and safe agent read/write support.
- Native tool-enabled model steps now retain bounded request estimates for
  tool schemas, selected history, continuations, and tool results, alongside
  per-step provider usage and cached-input usage when available.
- Debug JSON/JSONL/Markdown exports expose these records as
  `telemetry.agentSteps` while preserving the existing provider-usage and
  estimate filters.
- The Debug Mode settings panel now groups export controls, aligns switches to
  the right edge, and uses tighter section-specific spacing.
- Verification: 53 test files / 461 tests, TypeScript and production build,
  Prettier checks on changed code, and `git diff --check` passed.
- OpenResponses per-step telemetry parity remains open.

### 2026-08-19 — T42 Phase 6 Scoped: Port SyncIt Features

**New subtasks created for T42 (Remote Chat Storage & Sync):**

| Subtask | Feature | Priority | Status |
|---------|---------|----------|--------|
| **T42a** | Sync Index — Skip Unchanged Sessions | P1 | 🔄 review open |
| **T42b** | Atomic Writes | P1 | 🔄 review open |
| **T42c** | Concurrency Control | P1 | 🔄 review open |
| **T42d** | Server Signature / Cache Invalidation | P1 | 🔄 review open |
| **T42e** | Dry Run Mode | P2 | 🔄 review open |
| **T42f** | Progress UI Improvements | P2 | ⛔ SUPERSEDED by T58 |

**Design docs created:**
- `memory-bank/implementation-details/sync-index-design.md`
- `memory-bank/implementation-details/atomic-writes-design.md`
- `memory-bank/implementation-details/concurrency-control-design.md`
- `memory-bank/implementation-details/server-signature-design.md`
- `memory-bank/implementation-details/dry-run-design.md`
- `memory-bank/implementation-details/progress-ui-design.md`

---

# Active Context

*Last Updated: 2026-08-19 13:31:15 IST*

### 2026-08-19 — DeepSeek V4 Pricing Investigation + New Task Batch (T6a, T48, T49, T50, T51)

**New tasks created:**

| Task | Title | Priority | Status |
|------|-------|----------|--------|
| **T6a** | Token Counter Accuracy Fix — Full Request Payload Counting | HIGH | ✅ COMPLETE |
| **T48** | Conversation Compaction Mechanism | HIGH | 🔄 Active |
| **T49** | Settings Export and Import | MEDIUM | ✅ COMPLETE |
| **T50** | OpenAI Responses API / Threads Support (Stateful Sessions) | MEDIUM | 🔄 Active |
| **T51** | Opt-in Telemetry and Usage Data Collection | MEDIUM | ⛔ DISABLED |

- **T48**: Auto-summarize old conversation turns after N turns to reduce per-request payload.
- **T50**: OpenAI stateful sessions via Responses API.
- **T51**: REMOVED — Obsidian policy prohibits client-side telemetry.

**Implementation docs created/updated:**
- Updated `context-system-design.md` (T6a)
- Created `conversation-compaction-design.md` (T48)
- Created `settings-export-schema.md` (T49)
- Updated `openresponses-implementation.md` (T50)
- Created `telemetry-privacy-design.md` (T51) — archived

---

- **Commits**: `ac24ced` → ... → `e96b703` → `be3c3bb` → `29ad150` → `deff496`
- **Phase 1 (Architecture)**: StorageAdapter interface, LocalCache (IndexedDB), EncryptionLayer (AES-256-GCM via PBKDF2), SyncEngine (delta sync + 3 conflict strategies + state machine)
- **Phase 2 (WebDAV + Settings + Polish)**:
  - `WebDAVStorageAdapter.ts` — PROPFIND, GET, PUT, MKCOL, DELETE using Obsidian's `requestUrl()` for Electron sandbox compatibility
  - Settings types: `RemoteStorageConfig`, `WebDAVStorageConfig`, `S3StorageConfig`, `StorageBackendType`
  - Settings UI: enable toggle, backend selector, passphrase, auto-sync, conflict strategy, WebDAV credentials, test connection button, manual sync button
  - Wired into `SettingsTab` navigation and render pipeline
  - **ETag comparison** — replaced timestamp-based sync with ETag comparison to eliminate false re-downloads due to clock skew (`be3c3bb`)
  - **Terminal-style progress modal** — progress bar, per-session log, elapsed time, session titles instead of ID hashes (`29ad150`)
  - **Sync log files** — local (`sync.log`) + remote (`sync.log`) recording every operation (`29ad150`)
  - **Cancel support** — `_cancelled` flag checked between sessions, finishes current then stops (`deff496`)
- **Build**: TypeScript clean, all 236 tests pass
- **What's Working**: Full end-to-end sync with WebDAV (Nextcloud); 96 sessions populated; ETag prevents re-downloads; logs written locally and remotely; cancel stops sync between sessions
- **What's Next**: S3 backend, conflict resolution UI, sync status badge in chat UI, auto-sync on session changes
- **Task**: `memory-bank/tasks/T42.md` (updated)
- **Design doc**: `memory-bank/implementation-details/remote-chat-storage.md`

## 2026-09-19 19:45 IST — T71 done, T24 index-only startup shipped

Active focus is the `perf/chat-scroll-settings-lag` branch (9 commits, pushed;
HEAD `99860e6`), awaiting Deepak's device verdicts before merge to main and
v1.6.0. T71 (chat scroll perf + streaming follow) completed; T24 gained
index-only startup (57ms device boot load, hard save guard, lazy hydration);
T11 gained event logging + startup phase timings. Suite 506/506. Named next
startup bottleneck: SyncEngine WebDAV init ~4.1s (not started).
