/** File types the chat importer can read. */
export const IMPORTABLE_EXTENSIONS = ["json", "jsonl", "md"] as const;

/**
 * Name-only check used to build the import list. Nothing is read here:
 * the user picks files and only those are opened and parsed. Settings
 * exports share the .json extension but are never chat archives.
 */
export function isChatExportCandidate(file: {
	extension: string;
	basename: string;
}): boolean {
	return (
		(IMPORTABLE_EXTENSIONS as readonly string[]).includes(
			file.extension.toLowerCase(),
		) && !file.basename.startsWith("chat-lab-settings")
	);
}
