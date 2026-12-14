import type { App, TFile } from "obsidian";
import { isChatExportCandidate, summarizeChatExport } from "./detect";
import type { ChatExportSummary } from "./detect";

export interface ChatExportFile {
	file: TFile;
	summary: ChatExportSummary;
}

interface CacheEntry {
	mtime: number;
	size: number;
	summary: ChatExportSummary | null;
}

/** Classification of vault files, reused while a file's mtime and size are
	unchanged so reopening the import list is instant. */
const classificationCache = new Map<string, CacheEntry>();

export function clearChatExportCache(): void {
	classificationCache.clear();
}

export interface ScanOptions {
	onFound: (entry: ChatExportFile) => void;
	/** Called after each file is classified: (checked, total). */
	onProgress?: (checked: number, total: number) => void;
	isCancelled?: () => boolean;
}

/**
 * Find every chat export in the vault. Files already classified (same
 * mtime/size) are reported synchronously before any file is read; the rest
 * are read in the background, each reported as soon as it is classified.
 * No file is skipped and nothing is capped.
 */
export async function scanChatExportFiles(
	app: App,
	{ onFound, onProgress, isCancelled }: ScanOptions,
): Promise<void> {
	const candidates = app.vault.getFiles().filter(isChatExportCandidate);
	const total = candidates.length;
	let checked = 0;
	const finish = (file: TFile, summary: ChatExportSummary | null) => {
		checked++;
		if (summary && !isCancelled?.()) onFound({ file, summary });
		onProgress?.(checked, total);
	};

	const pending: TFile[] = [];
	for (const file of candidates) {
		const entry = classificationCache.get(file.path);
		if (
			entry &&
			entry.mtime === file.stat.mtime &&
			entry.size === file.stat.size
		)
			finish(file, entry.summary);
		else pending.push(file);
	}

	await Promise.all(
		pending.map(async (file) => {
			if (isCancelled?.()) return;
			let summary: ChatExportSummary | null = null;
			try {
				summary = summarizeChatExport(await app.vault.cachedRead(file));
			} catch {
				summary = null;
			}
			classificationCache.set(file.path, {
				mtime: file.stat.mtime,
				size: file.stat.size,
				summary,
			});
			finish(file, summary);
		}),
	);
}

function plural(n: number, word: string) {
	return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export function describeChatExportFile({ summary }: ChatExportFile): string {
	const parts = [plural(summary.chats, "chat")];
	if (summary.skipped) parts.push(`${summary.skipped} without messages`);
	return parts.join(", ");
}
