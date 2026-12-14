import { FuzzySuggestModal, Notice, TFile } from "obsidian";
import type { App } from "obsidian";
import type { ChatMessage, ChatSession, StoredChatData } from "../types";
import type { ObsidianAISettings } from "../settings";
import type { SessionStateOwner } from "../state/SessionStateOwner";
import {
	generateFilename,
	serializeChatExport,
	type ExportFormat,
	type ExportScope,
} from "./serialize";
import { describeExportFailures, resolveSessionsForExport } from "./resolve";
import {
	describeSkippedImports,
	makeImportedSessionsUnique,
	parseSessionArchiveDetailed,
} from "./parse";
import {
	isChatExportCandidate,
	summarizeChatExport,
	type ChatExportSummary,
} from "./detect";
import { saveToVault } from "./saveToVault";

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
	try {
		const resolved = await resolveSessionsForExport(
			sessions,
			host.peekSessionMessages?.bind(host),
		);
		const failureNote = describeExportFailures(resolved.failed);
		if (failureNote) new Notice(`⚠ ${failureNote}`, 10000);
		const content = serializeChatExport({
			kind: "sessions",
			sessions: resolved.sessions,
			scope,
			format,
			options: {
				debugMode: host.settings.debugMode,
				debugTelemetry: host.settings.debugTelemetry,
			},
		});
		const what = `${plural(sessions.length, "chat")} as ${FORMAT_LABEL[format]}`;
		if (destination === "clipboard") {
			await navigator.clipboard.writeText(content);
			new Notice(`Copied ${what}`);
			return { failedChats: resolved.failed.length };
		}
		const path = await saveToVault(
			host.app.vault,
			host.settings.exportFolder,
			generateFilename(scope, format, sessions[0]?.title),
			content,
		);
		new Notice(`Exported ${what} to ${path}`);
		return { path, failedChats: resolved.failed.length };
	} catch (error) {
		new Notice(
			`${destination === "clipboard" ? "Copy" : "Export"} failed: ${(error as Error)?.message ?? String(error)}`,
			6000,
		);
		return null;
	}
}

export interface ChatExportFile {
	file: TFile;
	summary: ChatExportSummary;
}

/** Every chat export in the vault, with its chat count. No cap. */
export async function findChatExportFiles(app: App): Promise<ChatExportFile[]> {
	const candidates = app.vault.getFiles().filter(isChatExportCandidate);
	const found = await Promise.all(
		candidates.map(async (file) => {
			try {
				const summary = summarizeChatExport(
					await app.vault.cachedRead(file),
				);
				return summary ? { file, summary } : null;
			} catch {
				return null;
			}
		}),
	);
	return found
		.filter((entry): entry is ChatExportFile => entry !== null)
		.sort((a, b) => b.file.stat.mtime - a.file.stat.mtime);
}

export function describeChatExportFile({ summary }: ChatExportFile): string {
	const parts = [plural(summary.chats, "chat")];
	if (summary.skipped) parts.push(`${summary.skipped} without messages`);
	return parts.join(", ");
}

/** Import one saved-chat archive, keeping existing sessions intact. */
export async function importChatsFromFile(
	host: ChatArchiveHost,
	file: TFile,
): Promise<number> {
	try {
		const content = await host.app.vault.read(file);
		const { sessions: imported, skipped } = parseSessionArchiveDetailed(
			content,
			file.basename,
		);
		const skippedNote = describeSkippedImports(skipped);
		let existingIds: Set<string>;
		let currentData: Awaited<ReturnType<typeof host.loadChatData>> | null =
			null;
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

		const { sessions, copiedIdCount } = makeImportedSessionsUnique(
			imported,
			existingIds,
		);

		if (host.sessionState) {
			for (const session of sessions)
				host.sessionState.addSession(session);
			await host.sessionState.flush();
		} else {
			if (!currentData)
				throw new Error("Could not load current saved chats.");
			await host.saveChatData({
				...currentData,
				sessions: [...currentData.sessions, ...sessions],
			});
		}
		new Notice(
			`Imported ${plural(sessions.length, "saved chat")}${copiedIdCount ? ` (${copiedIdCount} added as copies)` : ""}.`,
			5000,
		);
		if (skippedNote) new Notice(`⚠ ${skippedNote}`, 10000);
		return sessions.length;
	} catch (error) {
		new Notice(`Chat import failed: ${(error as Error).message}`, 6000);
		return 0;
	}
}

/**
 * Shared "Import chats…" flow for Chat History, the chat menu, the command
 * palette and Settings: lists every chat export in the vault (Obsidian's
 * native fuzzy picker) and imports the chosen file.
 */
export async function pickAndImportChats(
	host: ChatArchiveHost,
	onImported?: (count: number) => void,
): Promise<void> {
	const files = await findChatExportFiles(host.app);
	if (files.length === 0) {
		new Notice(
			"No saved-chat JSON or JSONL exports found in the vault.",
			5000,
		);
		return;
	}
	// Defined lazily so modules importing this file don't need the class at
	// load time (test mocks of "obsidian" omit FuzzySuggestModal).
	class ChatExportPicker extends FuzzySuggestModal<ChatExportFile> {
		getItems(): ChatExportFile[] {
			return files;
		}
		getItemText(item: ChatExportFile): string {
			return `${item.file.path} · ${describeChatExportFile(item)}`;
		}
		onChooseItem(item: ChatExportFile): void {
			void importChatsFromFile(host, item.file).then((count) => {
				if (count > 0) onImported?.(count);
			});
		}
	}
	const picker = new ChatExportPicker(host.app);
	picker.setPlaceholder(
		`Choose a chat export to import (${plural(files.length, "file")} found)`,
	);
	picker.open();
}
