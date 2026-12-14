import { beforeEach, describe, expect, it, vi } from "vitest";
import { Notice } from "obsidian";
import type { ChatSession } from "../../types";
import { exportChats, type ChatArchiveHost } from "../actions";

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
});
