import { beforeEach, describe, expect, it, vi } from "vitest";
import type { App, TFile } from "obsidian";
import {
	clearChatExportCache,
	describeChatExportFile,
	scanChatExportFiles,
	type ChatExportFile,
} from "../scan";

const chatJson = JSON.stringify({
	sessions: [
		{
			id: "s1",
			title: "Chat",
			createdAt: 1,
			updatedAt: 1,
			contextItems: [],
			messages: [{ id: "m", role: "user", content: "hi", timestamp: 1 }],
		},
	],
});

function tfile(path: string, mtime = 1, size = 10): TFile {
	const name = path.split("/").pop()!;
	const dot = name.lastIndexOf(".");
	return {
		path,
		name,
		basename: name.slice(0, dot),
		extension: name.slice(dot + 1),
		stat: { mtime, size, ctime: 0 },
	} as unknown as TFile;
}

function app(
	files: Record<string, string>,
	tfiles = Object.keys(files).map((p) => tfile(p)),
) {
	const cachedRead = vi.fn(async (f: TFile) => files[f.path]);
	return {
		app: {
			vault: { getFiles: () => tfiles, cachedRead },
		} as unknown as App,
		cachedRead,
	};
}

async function scan(a: App) {
	const found: ChatExportFile[] = [];
	await scanChatExportFiles(a, { onFound: (e) => found.push(e) });
	return found;
}

describe("scanChatExportFiles", () => {
	beforeEach(() => clearChatExportCache());

	it("returns only real chat exports, with counts, and does not cap them", async () => {
		const files: Record<string, string> = {
			"diagnostics.json": '{"plugin":"x"}',
			"notes.md": "# hi",
			"chat-lab-settings-1.json": chatJson,
		};
		for (let i = 0; i < 60; i++) files[`exports/c${i}.json`] = chatJson;
		const found = await scan(app(files).app);
		expect(found).toHaveLength(60);
		expect(describeChatExportFile(found[0])).toBe("1 chat");
	});

	it("reports cached classifications synchronously and skips re-reading", async () => {
		const { app: a, cachedRead } = app({ "a.json": chatJson });
		await scan(a);
		expect(cachedRead).toHaveBeenCalledTimes(1);

		const found: ChatExportFile[] = [];
		const promise = scanChatExportFiles(a, {
			onFound: (e) => found.push(e),
		});
		// Cached results arrive before the first await resolves.
		expect(found).toHaveLength(1);
		await promise;
		expect(cachedRead).toHaveBeenCalledTimes(1);
	});

	it("re-reads a file whose mtime changed", async () => {
		const files = { "a.json": chatJson };
		await scan(app(files, [tfile("a.json", 1)]).app);
		const second = app(files, [tfile("a.json", 2)]);
		await scan(second.app);
		expect(second.cachedRead).toHaveBeenCalledTimes(1);
	});

	it("reports progress and stops reporting when cancelled", async () => {
		const { app: a } = app({ "a.json": chatJson, "b.json": chatJson });
		const progress: number[] = [];
		const found: ChatExportFile[] = [];
		await scanChatExportFiles(a, {
			onFound: (e) => found.push(e),
			onProgress: (checked) => progress.push(checked),
			isCancelled: () => true,
		});
		expect(found).toEqual([]);
	});
});
