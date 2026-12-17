import { describe, expect, it, vi } from "vitest";
import type { ChatMessage, ChatSession } from "../../types";
import { describeExportFailures, resolveSessionsForExport } from "../resolve";
import { serializeChatExport } from "../serialize";

function msg(id: string, content: string): ChatMessage {
	return { id, role: "user", content, timestamp: 1 };
}

const hydrated: ChatSession = {
	id: "open-chat",
	title: "Opened chat",
	createdAt: 1,
	updatedAt: 2,
	messages: [msg("h1", "already loaded")],
	messageCount: 1,
	hydrated: true,
	contextItems: [],
};

const unhydrated: ChatSession = {
	id: "lazy-chat",
	title: "Never opened",
	createdAt: 1,
	updatedAt: 3,
	messages: [],
	messageCount: 2,
	hydrated: false,
	contextItems: [],
};

const broken: ChatSession = {
	id: "broken-chat",
	title: "Corrupt file",
	createdAt: 1,
	updatedAt: 4,
	messages: [],
	messageCount: 16,
	hydrated: false,
	contextItems: [],
};

const diskMessages = [msg("d1", "from disk"), msg("d2", "also from disk")];

describe("resolveSessionsForExport", () => {
	it("fills messages for unhydrated sessions via the pure peek", async () => {
		const peek = vi.fn(async (id: string) =>
			id === "lazy-chat" ? diskMessages : [],
		);
		const { sessions, failed } = await resolveSessionsForExport(
			[hydrated, unhydrated],
			peek,
		);
		expect(failed).toEqual([]);
		expect(peek).toHaveBeenCalledTimes(1);
		expect(peek).toHaveBeenCalledWith("lazy-chat");
		expect(sessions[1].messages).toEqual(diskMessages);
		expect(sessions[1].messageCount).toBe(2);
		// Export copy only: the in-memory session is not mutated/hydrated.
		expect(unhydrated.messages).toEqual([]);
		expect(unhydrated.hydrated).toBe(false);
	});

	it("leaves hydrated sessions untouched and does not read disk", async () => {
		const peek = vi.fn(async () => diskMessages);
		const { sessions, failed } = await resolveSessionsForExport(
			[hydrated],
			peek,
		);
		expect(peek).not.toHaveBeenCalled();
		expect(failed).toEqual([]);
		expect(sessions[0]).toBe(hydrated);
	});

	it("also resolves sessions with empty messages but messageCount > 0", async () => {
		const legacy = { ...unhydrated, hydrated: undefined };
		const { sessions } = await resolveSessionsForExport(
			[legacy],
			async () => diskMessages,
		);
		expect(sessions[0].messages).toHaveLength(2);
	});

	it("reports sessions whose messages cannot be read, keeping metadata", async () => {
		const peek = vi.fn(async (id: string) => {
			if (id === "broken-chat") throw new Error("ENOENT");
			return diskMessages;
		});
		const { sessions, failed } = await resolveSessionsForExport(
			[unhydrated, broken],
			peek,
		);
		expect(failed).toEqual([
			expect.objectContaining({
				id: "broken-chat",
				title: "Corrupt file",
				expectedMessages: 16,
				reason: expect.stringContaining("ENOENT"),
			}),
		]);
		expect(sessions).toHaveLength(2);
		expect(sessions[1]).toMatchObject({
			id: "broken-chat",
			messageCount: 16,
			_messagesUnavailable: true,
		});
		expect(describeExportFailures(failed)).toContain('"Corrupt file"');
	});

	it("reports an empty peek result as a failure", async () => {
		const { failed } = await resolveSessionsForExport(
			[broken],
			async () => [],
		);
		expect(failed.map((f) => f.id)).toEqual(["broken-chat"]);
	});

	it("does not report genuinely empty chats", async () => {
		const empty = { ...unhydrated, messageCount: 0 };
		const { failed, sessions } = await resolveSessionsForExport(
			[empty],
			async () => [],
		);
		expect(failed).toEqual([]);
		expect(sessions[0]).not.toHaveProperty("_messagesUnavailable");
	});

	it("returns no failure note when nothing failed", () => {
		expect(describeExportFailures([])).toBeNull();
	});
});

describe("multi-session export of resolved sessions", () => {
	async function resolved() {
		return (
			await resolveSessionsForExport(
				[hydrated, unhydrated, broken],
				async (id) => (id === "lazy-chat" ? diskMessages : []),
			)
		).sessions;
	}

	it("JSON export carries messages for unopened chats and omits `hydrated`", async () => {
		const out = JSON.parse(
			serializeChatExport({
				kind: "sessions",
				sessions: await resolved(),
				scope: "all",
				format: "json",
			}),
		);
		expect(out.sessions[0].messages).toEqual(hydrated.messages);
		expect(out.sessions[1].messages).toEqual(diskMessages);
		expect(out.totalMessages).toBe(3);
		for (const s of out.sessions) expect(s).not.toHaveProperty("hydrated");
		expect(out.sessions[2]._messagesUnavailable).toBe(true);
	});

	it("JSONL export carries messages for unopened chats", async () => {
		const lines = serializeChatExport({
			kind: "sessions",
			sessions: await resolved(),
			scope: "multiple",
			format: "jsonl",
		})
			.trim()
			.split("\n")
			.map((line) => JSON.parse(line));
		expect(lines[1].messages).toEqual(diskMessages);
		for (const s of lines) expect(s).not.toHaveProperty("hydrated");
	});

	it("Markdown export renders unopened chat messages and flags failures", async () => {
		const md = serializeChatExport({
			kind: "sessions",
			sessions: await resolved(),
			scope: "all",
			format: "md",
		});
		expect(md).toContain("from disk");
		expect(md).toContain("also from disk");
		expect(md).toContain(
			"unavailable (16 stored messages could not be read)",
		);
	});

	it("single-session JSON export omits `hydrated`", () => {
		const out = JSON.parse(
			serializeChatExport({
				kind: "sessions",
				sessions: [hydrated],
				scope: "single",
				format: "json",
			}),
		);
		expect(out).not.toHaveProperty("hydrated");
		expect(out.messages).toEqual(hydrated.messages);
	});
});
