import { describe, expect, it, vi } from "vitest";
import type { App, TFile } from "obsidian";
import { describeImportFile, listImportableFiles } from "../scan";

function tfile(path: string, mtime = 1): TFile {
	const name = path.split("/").pop()!;
	const dot = name.lastIndexOf(".");
	return {
		path,
		name,
		basename: name.slice(0, dot),
		extension: name.slice(dot + 1),
		parent: {
			path: path.includes("/")
				? path.split("/").slice(0, -1).join("/")
				: "/",
		},
		stat: { mtime, size: 1, ctime: 0 },
	} as unknown as TFile;
}

function app(files: TFile[]) {
	const reads = {
		read: vi.fn(),
		cachedRead: vi.fn(),
		readBinary: vi.fn(),
		adapterRead: vi.fn(),
	};
	const a = {
		vault: {
			getFiles: () => files,
			read: reads.read,
			cachedRead: reads.cachedRead,
			readBinary: reads.readBinary,
			adapter: { read: reads.adapterRead },
		},
	} as unknown as App;
	return { a, reads };
}

describe("listImportableFiles", () => {
	it("lists json, jsonl and md files newest first without reading any", () => {
		const { a, reads } = app([
			tfile("a.json", 1),
			tfile("Exports/b.md", 3),
			tfile("c.jsonl", 2),
			tfile("pic.png", 9),
			tfile("chat-lab-settings-1.json", 9),
		]);
		expect(listImportableFiles(a).map((f) => f.path)).toEqual([
			"Exports/b.md",
			"c.jsonl",
			"a.json",
		]);
		for (const read of Object.values(reads))
			expect(read).not.toHaveBeenCalled();
	});

	it("does not cap the list", () => {
		const many = Array.from({ length: 500 }, (_, i) =>
			tfile(`n/${i}.md`, i),
		);
		expect(listImportableFiles(app(many).a)).toHaveLength(500);
	});

	it("describes a file by folder and format", () => {
		expect(describeImportFile(tfile("Exports/b.md"))).toBe(
			"Exports · Markdown",
		);
		expect(describeImportFile(tfile("c.jsonl"))).toBe("JSONL");
	});
});
