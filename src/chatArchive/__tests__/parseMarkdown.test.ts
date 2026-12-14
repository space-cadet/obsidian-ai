import { describe, expect, it } from "vitest";
import type { ChatSession } from "../../types";
import { serializeToMarkdown } from "../serialize";
import { parseSessionArchiveDetailed } from "../parse";

const session = (id: string, title: string, tags?: string[]): ChatSession => ({
	id,
	title,
	createdAt: Date.UTC(2026, 0, 1),
	updatedAt: Date.UTC(2026, 0, 2),
	contextItems: [],
	tags,
	messages: [
		{
			id: `${id}1`,
			role: "user",
			content: "Question?\n\nWith two paragraphs.",
			timestamp: Date.UTC(2026, 0, 1, 10),
		},
		{
			id: `${id}2`,
			role: "assistant",
			content: "Answer with a rule below\n\n---\n\nand more.",
			timestamp: Date.UTC(2026, 0, 1, 10, 5),
			modelName: "test-model",
			agentName: "Helper",
			isError: true,
		},
	],
});

describe("Markdown import", () => {
	it("reads a single-chat Markdown export", () => {
		const md = serializeToMarkdown(
			[session("a", "Single chat", ["x", "y"])],
			"single",
		);
		const { sessions, skipped } = parseSessionArchiveDetailed(
			md,
			"fallback",
		);
		expect(skipped).toEqual([]);
		expect(sessions).toHaveLength(1);
		const [chat] = sessions;
		expect(chat.title).toBe("Single chat");
		expect(chat.tags).toEqual(["x", "y"]);
		expect(chat.messages.map((m) => [m.role, m.content])).toEqual([
			["user", "Question?\n\nWith two paragraphs."],
			["assistant", "Answer with a rule below\n\n---\n\nand more."],
		]);
		expect(chat.messages[0].timestamp).toBe(Date.UTC(2026, 0, 1, 10));
		expect(chat.messages[1]).toMatchObject({
			modelName: "test-model",
			agentName: "Helper",
			isError: true,
		});
		expect(chat.createdAt).toBe(Date.UTC(2026, 0, 1, 10));
		expect(chat.updatedAt).toBe(Date.UTC(2026, 0, 1, 10, 5));
	});

	it("reads a multi-chat Markdown export as separate chats with fresh ids", () => {
		const md = serializeToMarkdown(
			[session("a", "First"), session("b", "Second", ["t"])],
			"multiple",
		);
		const { sessions } = parseSessionArchiveDetailed(md);
		expect(sessions.map((s) => s.title)).toEqual(["First", "Second"]);
		expect(sessions.map((s) => s.messages.length)).toEqual([2, 2]);
		expect(sessions[1].tags).toEqual(["t"]);
		expect(new Set(sessions.map((s) => s.id)).size).toBe(2);
		expect(sessions.map((s) => s.id)).not.toContain("a");
	});

	it("rejects Markdown that is not a chat export", () => {
		expect(() =>
			parseSessionArchiveDetailed("# Meeting notes\n\nSome text.\n"),
		).toThrow(/not a Chat Lab chat export/);
	});

	it("still reads JSON after the Markdown check", () => {
		const json = JSON.stringify({ sessions: [session("a", "J")] });
		expect(parseSessionArchiveDetailed(json).sessions).toHaveLength(1);
	});
});
