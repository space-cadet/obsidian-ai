import { Notice } from "obsidian";
import type { TFile } from "obsidian";
import type { App } from "obsidian";
import type { ChatMessage, ChatSession, StoredChatData } from "../types";
import type { ObsidianAISettings } from "../settings";
import type { SessionStateOwner } from "../state/SessionStateOwner";
import {
	generateFilename,
	serializeChatExport,
	streamChatExportToSink,
	type ExportFormat,
	type ExportScope,
} from "./serialize";
import { describeExportFailures, resolveSessionsForExport } from "./resolve";
import {
	describeSkippedImports,
	makeImportedSessionsUnique,
	parseSessionArchiveDetailed,
	type SkippedImportSession,
} from "./parse";
import {
	planImport,
	type ConfirmDuplicates,
	type ParsedImportFile,
} from "./importPlan";
import { ChatImportModal } from "../modals/ChatImportModal";
import { promptDuplicates } from "../modals/ImportDuplicatesModal";
import { streamToVault } from "./saveToVault";

/** The plugin surface chat export/import needs (kept narrow for tests). */
export interface ChatArchiveHost {
	app: App;
	settings: Pick<
		ObsidianAISettings,
		"debugMode" | "debugTelemetry" | "exportFolder"
	>;
	sessionState?: SessionStateOwner | null;
	/** Pure read of an unopened chat's messages (no hydration). */
	peekSessionMessages?(sessionId: string): Promise<ChatMessage[]>;
	loadChatData(opts?: { hydrate?: boolean }): Promise<StoredChatData>;
	saveChatData(data: StoredChatData): Promise<void>;
}

const FORMAT_LABEL: Record<ExportFormat, string> = {
	md: "Markdown",
	json: "JSON",
	jsonl: "JSONL",
};

export interface ExportChatsRequest {
	sessions: ChatSession[];
	format: ExportFormat;
	destination: "vault" | "clipboard";
	/** "all" names the file all_chats_export; otherwise derived from count. */
	scope?: ExportScope;
}

export interface ExportChatsResult {
	path?: string;
	failedChats: number;
}

function plural(n: number, word: string) {
	return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/**
 * Single entry point for copying or saving chats: loads messages of chats
 * not opened this session (without hydrating them), serializes, then writes
 * to the clipboard or the configured export folder. Reports every outcome
 * with a Notice; never throws.
 */
export async function exportChats(
	host: ChatArchiveHost,
	request: ExportChatsRequest,
): Promise<ExportChatsResult | null> {
	const { sessions, format, destination } = request;
	if (sessions.length === 0) {
		new Notice("No chats selected.");
		return null;
	}
	const scope: ExportScope =
		sessions.length === 1 ? "single" : (request.scope ?? "multiple");
	const exportOptions = {
		debugMode: host.settings.debugMode,
		debugTelemetry: host.settings.debugTelemetry,
	};
	const peek = host.peekSessionMessages?.bind(host);
	const what = `${plural(sessions.length, "chat")} as ${FORMAT_LABEL[format]}`;

	if (destination === "clipboard") {
		try {
			const resolved = await resolveSessionsForExport(sessions, peek);
			const failureNote = describeExportFailures(resolved.failed);
			if (failureNote) new Notice(`⚠ ${failureNote}`, 10000);
			const content = serializeChatExport({
				kind: "sessions",
				sessions: resolved.sessions,
				scope,
				format,
				options: exportOptions,
			});
			await navigator.clipboard.writeText(content);
			new Notice(`Copied ${what}`);
			return { failedChats: resolved.failed.length };
		} catch (error) {
			new Notice(
				`Copy failed: ${(error as Error)?.message ?? String(error)}`,
				6000,
			);
			return null;
		}
	}

	const progressNotice =
		sessions.length > 1
			? new Notice(`Exporting 0 / ${sessions.length}…`, 0)
			: null;
	try {
		const { path, result } = await streamToVault(
			host.app.vault,
			host.settings.exportFolder,
			generateFilename(scope, format, sessions[0]?.title),
			(sink) =>
				streamChatExportToSink({
					sessions,
					scope,
					format,
					sink,
					options: exportOptions,
					peekSessionMessages: peek,
					onProgress: (completed, total) => {
						if (progressNotice && total > 1) {
							(
								progressNotice as unknown as {
									setMessage?: (msg: string) => void;
								}
							).setMessage?.(
								`Exporting ${completed} / ${total}…`,
							);
						}
					},
				}),
		);
		progressNotice?.hide?.();
		const failureNote = describeExportFailures(result.failed);
		if (failureNote) new Notice(`⚠ ${failureNote}`, 10000);
		new Notice(`Exported ${what} to ${path}`);
		return { path, failedChats: result.failed.length };
	} catch (error) {
		progressNotice?.hide?.();
		new Notice(
			`Export failed: ${(error as Error)?.message ?? String(error)}`,
			6000,
		);
		return null;
	}
}

/** Import the chats in the selected files. Duplicates (ids already in the
	vault, deleted from it, or repeated across files) need a decision first. */
export async function importChatsFromFiles(
	host: ChatArchiveHost,
	files: TFile[],
	confirmDuplicates: ConfirmDuplicates = (info) =>
		promptDuplicates(host.app, info),
): Promise<number> {
	try {
		const parsed: ParsedImportFile[] = [];
		const failures: string[] = [];
		for (const file of files) {
			try {
				const { sessions, skipped } = parseSessionArchiveDetailed(
					await host.app.vault.read(file),
					file.basename,
				);
				parsed.push({ name: file.name, sessions, skipped });
			} catch (error) {
				failures.push(`${file.name}: ${(error as Error).message}`);
			}
		}
		if (failures.length)
			new Notice(
				`Could not import ${plural(failures.length, "file")}:\n${failures.join("\n")}`,
				10000,
			);
		if (parsed.length === 0) return 0;
		const skipped: SkippedImportSession[] = parsed.flatMap(
			(f) => f.skipped,
		);
		const skippedNote = describeSkippedImports(skipped);

		let existingIds: Set<string>;
		let currentData: StoredChatData | null = null;
		if (host.sessionState) {
			const owner = host.sessionState;
			await owner.initialize();
			existingIds = new Set([
				...owner.getSnapshot().sessions.map((session) => session.id),
				...(owner.getSnapshot().deletedSessionIds ?? []),
			]);
		} else {
			currentData = await host.loadChatData({ hydrate: true });
			existingIds = new Set([
				...currentData.sessions.map((session) => session.id),
				...(currentData.deletedSessionIds ?? []),
			]);
		}

		const plan = planImport(parsed, existingIds);
		let toAdd = plan.fresh;
		let copiedIdCount = 0;
		if (plan.duplicates.length > 0) {
			const choice = await confirmDuplicates({
				duplicates: plan.duplicates,
				freshCount: plan.fresh.length,
			});
			if (choice === "cancel") {
				new Notice("Import cancelled. No chats were added.");
				return 0;
			}
			if (choice === "copies") {
				const unique = makeImportedSessionsUnique(
					parsed.flatMap((f) => f.sessions),
					existingIds,
				);
				toAdd = unique.sessions;
				copiedIdCount = unique.copiedIdCount;
			}
		}
		if (toAdd.length === 0) {
			new Notice(
				plan.duplicates.length
					? `Nothing imported: all ${plural(plan.duplicates.length, "chat")} already exist.`
					: "Nothing to import.",
				6000,
			);
			if (skippedNote) new Notice(`⚠ ${skippedNote}`, 10000);
			return 0;
		}

		if (host.sessionState) {
			for (const session of toAdd) host.sessionState.addSession(session);
			await host.sessionState.flush();
		} else {
			if (!currentData)
				throw new Error("Could not load current saved chats.");
			await host.saveChatData({
				...currentData,
				sessions: [...currentData.sessions, ...toAdd],
			});
		}
		const skippedDuplicates =
			plan.duplicates.length > 0 && copiedIdCount === 0
				? ` (${plural(plan.duplicates.length, "duplicate")} skipped)`
				: "";
		new Notice(
			`Imported ${plural(toAdd.length, "saved chat")}${copiedIdCount ? ` (${copiedIdCount} added as copies)` : ""}${skippedDuplicates}.`,
			5000,
		);
		if (skippedNote) new Notice(`⚠ ${skippedNote}`, 10000);
		return toAdd.length;
	} catch (error) {
		new Notice(`Chat import failed: ${(error as Error).message}`, 6000);
		return 0;
	}
}

/**
 * Shared "Import chats…" flow for Chat History, the chat menu, the command
 * palette and Settings. The picker opens immediately and fills in as the
 * vault is scanned; several files can be imported at once.
 */
export function pickAndImportChats(
	host: ChatArchiveHost,
	onImported?: (count: number) => void,
): void {
	new ChatImportModal(host.app, (files) => {
		void importChatsFromFiles(host, files).then((count) => {
			if (count > 0) onImported?.(count);
		});
	}).open();
}
