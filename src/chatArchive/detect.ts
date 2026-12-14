import { parseSessionArchiveRecords } from "./parse";

export interface ChatExportSummary {
	/** Chats that would be imported. */
	chats: number;
	/** Chats flagged as exported without messages (skipped on import). */
	skipped: number;
}

/** Settings exports share the .json extension but are never chat archives. */
export function isChatExportCandidate(file: {
	extension: string;
	basename: string;
}): boolean {
	return (
		(file.extension === "json" || file.extension === "jsonl") &&
		!file.basename.startsWith("chat-lab-settings")
	);
}

/**
 * Returns a summary when `text` is a saved-chat JSON/JSONL export, or null
 * for any other JSON (diagnostics, memories, unrelated data).
 */
export function summarizeChatExport(text: string): ChatExportSummary | null {
	try {
		const parsed = parseSessionArchiveRecords(text);
		return {
			chats: parsed.sessions.length,
			skipped: parsed.skipped.length,
		};
	} catch {
		return null;
	}
}
