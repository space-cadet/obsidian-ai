import { describe, expect, it } from "vitest";
import { isChatExportCandidate, summarizeChatExport } from "../detect";

const session = {
	id: "s1",
	title: "Chat",
	createdAt: 1,
	updatedAt: 2,
	contextItems: [],
	messages: [{ id: "m1", role: "user", content: "hi", timestamp: 1 }],
};

describe("chat export detection", () => {
	it("counts chats and skipped chats in a chat export", () => {
		const text = JSON.stringify({
			sessions: [
				session,
				{
					...session,
					id: "s2",
					_messagesUnavailable: true,
					messages: [],
				},
			],
		});
		expect(summarizeChatExport(text)).toEqual({ chats: 1, skipped: 1 });
	});

	it("recognizes an archive whose chats are all unreadable", () => {
		const text = JSON.stringify({
			...session,
			messages: [],
			_messagesUnavailable: true,
		});
		expect(summarizeChatExport(text)).toEqual({ chats: 0, skipped: 1 });
	});

	it("rejects other JSON files in the vault", () => {
		expect(
			summarizeChatExport('{"plugin":"diagnostics","a":1}'),
		).toBeNull();
		expect(summarizeChatExport('[{"id":"m","content":"x"}]')).toBeNull();
		expect(summarizeChatExport("not json")).toBeNull();
		expect(summarizeChatExport("")).toBeNull();
	});

	it("filters candidates by extension and settings exports", () => {
		expect(
			isChatExportCandidate({ extension: "json", basename: "a" }),
		).toBe(true);
		expect(
			isChatExportCandidate({ extension: "jsonl", basename: "a" }),
		).toBe(true);
		expect(isChatExportCandidate({ extension: "md", basename: "a" })).toBe(
			false,
		);
		expect(
			isChatExportCandidate({
				extension: "json",
				basename: "chat-lab-settings-1",
			}),
		).toBe(false);
	});
});
