import { beforeEach, describe, expect, it, vi } from "vitest";
import { Notice } from "obsidian";
import type { ChatSession } from "../../types";
import {
	exportChats,
	importChatsFromFiles,
	type ChatArchiveHost,
} from "../actions";

vi.mock("obsidian", async (orig) => {
	const mod = await orig<typeof import("obsidian")>();
	const notices: string[] = [];
	class RecordingNotice {
		constructor(public message: string) {
			notices.push(message);
		}
		static notices = notices;
	}
	return {
		...mod,
		Notice: RecordingNotice,
		FuzzySuggestModal: class {},
		normalizePath: (p: string) => p.replace(/\/+/g, "/"),
	};
});

const notices = () => (Notice as unknown as { notices: string[] }).notices;

function session(over: Partial<ChatSession>): ChatSession {
	return {
		id: "s",
		title: "Chat",
		createdAt: 1,
		updatedAt: 2,
		contextItems: [],
		messages: [{ id: "m", role: "user", content: "hello", timestamp: 1 }],
		...over,
	};
}

function host(over: Partial<ChatArchiveHost> = {}) {
	const files = new Map<string, string>();
	const h = {
		app: {
			vault: {
				create: vi.fn(async (path: string, content: string) => {
					if (files.has(path))
						throw new Error("File already exists.");
					files.set(path, content);
				}),
			},
		},
		settings: {
			debugMode: false,
			debugTelemetry: {} as never,
			exportFolder: "Exports",
		},
		sessionState: null,
		loadChatData: vi.fn(),
		saveChatData: vi.fn(),
		...over,
	} as unknown as ChatArchiveHost;
	return { h, files };
}

describe("exportChats", () => {
	beforeEach(() => {
		notices().length = 0;
	});

	it("saves unopened chats with their messages into the export folder", async () => {
		const disk = [
			{
				id: "d",
				role: "user" as const,
				content: "from disk",
				timestamp: 1,
			},
		];
		const { h, files } = host({
			peekSessionMessages: vi.fn(async () => disk),
		});
		const unopened = session({
			id: "u",
			messages: [],
			messageCount: 1,
			hydrated: false,
		});
		const result = await exportChats(h, {
			sessions: [session({}), unopened],
			format: "json",
			destination: "vault",
			scope: "multiple",
		});
		expect(result?.path).toBe("Exports/chats_export.json");
		const out = JSON.parse(files.get("Exports/chats_export.json")!);
		expect(out.sessions[1].messages).toEqual(disk);
		expect(out.sessions[1]).not.toHaveProperty("hydrated");
	});

	it("warns about chats whose messages cannot be read", async () => {
		const { h } = host({ peekSessionMessages: vi.fn(async () => []) });
		const bad = session({
			id: "b",
			title: "Broken",
			messages: [],
			messageCount: 5,
			hydrated: false,
		});
		const result = await exportChats(h, {
			sessions: [bad],
			format: "md",
			destination: "vault",
		});
		expect(result?.failedChats).toBe(1);
		expect(notices().some((n) => n.includes('"Broken"'))).toBe(true);
	});

	it("copies to the clipboard", async () => {
		const writeText = vi.fn(async () => {});
		vi.stubGlobal("navigator", { clipboard: { writeText } });
		const { h } = host();
		await exportChats(h, {
			sessions: [session({})],
			format: "md",
			destination: "clipboard",
		});
		expect(writeText).toHaveBeenCalledOnce();
		expect(notices()).toContain("Copied 1 chat as Markdown");
		vi.unstubAllGlobals();
	});

	it("reports real write errors instead of retrying", async () => {
		const { h } = host();
		(h.app.vault.create as ReturnType<typeof vi.fn>).mockRejectedValue(
			new Error("Permission denied"),
		);
		const result = await exportChats(h, {
			sessions: [session({})],
			format: "md",
			destination: "vault",
		});
		expect(result).toBeNull();
		expect(notices().some((n) => n.includes("Permission denied"))).toBe(
			true,
		);
	});

	it("does nothing without a selection", async () => {
		const { h } = host();
		expect(
			await exportChats(h, {
				sessions: [],
				format: "md",
				destination: "vault",
			}),
		).toBeNull();
		expect(notices()).toContain("No chats selected.");
	});

	it("streams multi-chat vault exports incrementally via create and append while preserving frontmatter and failure warnings", async () => {
		const files = new Map<string, string>();
		const createCalls: string[] = [];
		const appendCalls: string[] = [];
		const streamingVault = {
			create: vi.fn(async (path: string, content: string) => {
				if (files.has(path)) throw new Error("File already exists.");
				createCalls.push(content);
				files.set(path, content);
				return { path };
			}),
			append: vi.fn(async (file: { path: string }, content: string) => {
				appendCalls.push(content);
				files.set(file.path, (files.get(file.path) ?? "") + content);
			}),
		};
		const { h } = host({
			app: { vault: streamingVault } as unknown as ChatArchiveHost["app"],
			peekSessionMessages: vi.fn(async (id: string) =>
				id === "good-u"
					? [
							{
								id: "m-disk",
								role: "user" as const,
								content: "streamed from disk",
								timestamp: 10,
							},
						]
					: [],
			),
		});
		const goodUnhydrated = session({
			id: "good-u",
			title: "Good Unhydrated",
			messages: [],
			messageCount: 1,
			hydrated: false,
		});
		const badUnhydrated = session({
			id: "bad-u",
			title: "Missing File",
			messages: [],
			messageCount: 3,
			hydrated: false,
		});

		const result = await exportChats(h, {
			sessions: [goodUnhydrated, badUnhydrated],
			format: "md",
			destination: "vault",
			scope: "multiple",
		});

		expect(result).toEqual({
			path: "Exports/chats_export.md",
			failedChats: 1,
		});
		expect(createCalls).toHaveLength(1);
		expect(appendCalls.length).toBeGreaterThanOrEqual(2);
		const content = files.get("Exports/chats_export.md")!;
		expect(content).toContain("chatlab: 1");
		expect(content).toContain('"messagesUnavailable":true');
		expect(content).toContain("streamed from disk");
		expect(notices().some((n) => n.includes('"Missing File"'))).toBe(true);
	});
});

describe("importChatsFromFiles", () => {
	const chatFile = (name: string, ids: string[]) => ({
		file: {
			name,
			basename: name.replace(/\.json$/, ""),
		} as unknown as import("obsidian").TFile,
		text: JSON.stringify({
			sessions: ids.map((id) => ({
				id,
				title: `Chat ${id}`,
				createdAt: 1,
				updatedAt: 1,
				contextItems: [],
				messages: [
					{
						id: `${id}-m`,
						role: "user",
						content: "hi",
						timestamp: 1,
					},
				],
			})),
		}),
	});

	function importHost(
		existing: string[],
		files: ReturnType<typeof chatFile>[],
	) {
		const added: ChatSession[] = [];
		const byName = new Map(files.map((f) => [f.file.name, f.text]));
		const h = {
			app: {
				vault: {
					read: vi.fn(async (f: { name: string }) =>
						byName.get(f.name),
					),
				},
			},
			settings: { exportFolder: "" },
			sessionState: {
				initialize: vi.fn(async () => {}),
				getSnapshot: () => ({
					sessions: existing.map((id) => ({ id })),
					deletedSessionIds: [],
				}),
				addSession: (s: ChatSession) => added.push(s),
				flush: vi.fn(async () => {}),
			},
			loadChatData: vi.fn(),
			saveChatData: vi.fn(),
		} as unknown as ChatArchiveHost;
		return { h, added };
	}

	beforeEach(() => {
		notices().length = 0;
	});

	it("imports several files at once without asking when nothing is duplicated", async () => {
		const files = [
			chatFile("a.json", ["1"]),
			chatFile("b.json", ["2", "3"]),
		];
		const { h, added } = importHost([], files);
		const confirm = vi.fn();
		const count = await importChatsFromFiles(
			h,
			files.map((f) => f.file),
			confirm,
		);
		expect(count).toBe(3);
		expect(confirm).not.toHaveBeenCalled();
		expect(added.map((s) => s.id)).toEqual(["1", "2", "3"]);
	});

	it("asks before importing duplicates and skips them on request", async () => {
		const files = [chatFile("a.json", ["1", "2"])];
		const { h, added } = importHost(["2"], files);
		const confirm = vi.fn(async () => "skip" as const);
		const count = await importChatsFromFiles(
			h,
			files.map((f) => f.file),
			confirm,
		);
		expect(confirm).toHaveBeenCalledWith({
			duplicates: [expect.objectContaining({ id: "2" })],
			freshCount: 1,
		});
		expect(count).toBe(1);
		expect(added.map((s) => s.id)).toEqual(["1"]);
		expect(notices().some((n) => n.includes("1 duplicate skipped"))).toBe(
			true,
		);
	});

	it("adds duplicates as copies with new ids when chosen", async () => {
		const files = [chatFile("a.json", ["1", "2"])];
		const { h, added } = importHost(["2"], files);
		const count = await importChatsFromFiles(
			h,
			files.map((f) => f.file),
			async () => "copies",
		);
		expect(count).toBe(2);
		expect(added[0].id).toBe("1");
		expect(added[1].id).not.toBe("2");
		expect(notices().some((n) => n.includes("1 added as copies"))).toBe(
			true,
		);
	});

	it("adds nothing when the user cancels", async () => {
		const files = [chatFile("a.json", ["1"])];
		const { h, added } = importHost(["1"], files);
		const count = await importChatsFromFiles(
			h,
			files.map((f) => f.file),
			async () => "cancel",
		);
		expect(count).toBe(0);
		expect(added).toEqual([]);
		expect(notices()).toContain("Import cancelled. No chats were added.");
	});

	it("treats a chat repeated across selected files as a duplicate", async () => {
		const files = [chatFile("a.json", ["1"]), chatFile("b.json", ["1"])];
		const { h, added } = importHost([], files);
		const confirm = vi.fn(async () => "skip" as const);
		await importChatsFromFiles(
			h,
			files.map((f) => f.file),
			confirm,
		);
		expect(confirm).toHaveBeenCalledOnce();
		expect(added).toHaveLength(1);
	});

	it("keeps going when one selected file is not a chat export", async () => {
		const files = [chatFile("a.json", ["1"])];
		const bad = {
			file: { name: "bad.json", basename: "bad" } as never,
			text: "not json",
		};
		const { h, added } = importHost([], [...files, bad]);
		const count = await importChatsFromFiles(h, [bad.file, files[0].file]);
		expect(count).toBe(1);
		expect(added).toHaveLength(1);
		expect(notices().some((n) => n.includes("bad.json"))).toBe(true);
	});
});
