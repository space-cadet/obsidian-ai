import type { App, TFile } from "obsidian";
import { isChatExportCandidate } from "./detect";

/**
 * Every JSON, JSONL and Markdown file in the vault, newest first. Pure
 * listing from Obsidian's file index: no file is opened or read, and nothing
 * is capped. Files are only read after the user chooses them.
 */
export function listImportableFiles(app: App): TFile[] {
	return app.vault
		.getFiles()
		.filter(isChatExportCandidate)
		.sort((a, b) => b.stat.mtime - a.stat.mtime);
}

const FORMAT_LABEL: Record<string, string> = {
	json: "JSON",
	jsonl: "JSONL",
	md: "Markdown",
};

export function describeImportFile(
	file: Pick<TFile, "extension" | "parent">,
): string {
	const folder = file.parent?.path;
	const kind = FORMAT_LABEL[file.extension.toLowerCase()] ?? file.extension;
	return (folder && folder !== "/" ? folder + " · " : "") + kind;
}
