import type { ChatSession } from "../types";
import type { SkippedImportSession } from "./parse";

export interface ParsedImportFile {
	name: string;
	sessions: ChatSession[];
	skipped: SkippedImportSession[];
}

export interface ImportPlan {
	/** Chats whose id is not in the vault and not seen earlier in the batch. */
	fresh: ChatSession[];
	/** Chats whose id already exists, was deleted from this vault, or appears
		more than once across the selected files. */
	duplicates: ChatSession[];
}

/**
 * Split everything parsed from the selected files into new chats and
 * duplicates, in file order. `existingIds` should include deleted-session
 * tombstones: re-importing a deleted chat is a duplicate too.
 */
export function planImport(
	files: ParsedImportFile[],
	existingIds: ReadonlySet<string>,
): ImportPlan {
	const seen = new Set(existingIds);
	const plan: ImportPlan = { fresh: [], duplicates: [] };
	for (const file of files) {
		for (const session of file.sessions) {
			if (seen.has(session.id)) plan.duplicates.push(session);
			else {
				seen.add(session.id);
				plan.fresh.push(session);
			}
		}
	}
	return plan;
}

export type DuplicateChoice = "skip" | "copies" | "cancel";

export interface DuplicateInfo {
	duplicates: ChatSession[];
	freshCount: number;
}

/** Asks the user how to handle duplicate chats (injected for tests). */
export type ConfirmDuplicates = (
	info: DuplicateInfo,
) => Promise<DuplicateChoice>;
