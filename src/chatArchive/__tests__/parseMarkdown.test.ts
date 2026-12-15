import { describe, expect, it } from "vitest";
import type { ChatSession } from "../../types";
import { serializeToMarkdown } from "../serialize";
import { parseSessionArchiveDetailed } from "../parse";
import { DEFAULT_SETTINGS } from "../../settings";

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
		// Frontmatter carries the real id and dates, not values guessed from messages.
		expect(chat.id).toBe("a");
		expect(chat.createdAt).toBe(Date.UTC(2026, 0, 1));
		expect(chat.updatedAt).toBe(Date.UTC(2026, 0, 2));
	});

	it("reads a multi-chat Markdown export as separate chats keeping their ids", () => {
		const md = serializeToMarkdown(
			[session("a", "First"), session("b", "Second", ["t"])],
			"multiple",
		);
		const { sessions } = parseSessionArchiveDetailed(md);
		expect(sessions.map((s) => s.title)).toEqual(["First", "Second"]);
		expect(sessions.map((s) => s.messages.length)).toEqual([2, 2]);
		expect(sessions[1].tags).toEqual(["t"]);
		expect(sessions.map((s) => s.id)).toEqual(["a", "b"]);
		expect(sessions.map((s) => s.createdAt)).toEqual([
			Date.UTC(2026, 0, 1),
			Date.UTC(2026, 0, 1),
		]);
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

	it("writes machine-readable YAML frontmatter that Obsidian shows as properties", () => {
		const single = serializeToMarkdown(
			[session("a", 'Say "hi": now', ["x"])],
			"single",
		);
		expect(
			single.startsWith(
				'---\nchatlab: 1\nid: "a"\ntitle: "Say \\"hi\\": now"\n',
			),
		).toBe(true);
		expect(single).toContain('created: "2026-01-01T00:00:00.000Z"');
		expect(single).toContain("messageCount: 2");
		expect(single).toContain('tags: ["x"]');
		const multi = serializeToMarkdown(
			[session("a", "A"), session("b", "B")],
			"multiple",
		);
		expect(multi.startsWith("---\nchatlab: 1\nexportedAt: ")).toBe(true);
		expect(multi).toContain('\nsessions:\n  - {"id":"a","title":"A"');
	});

	it("keeps a title with quotes and colons intact through frontmatter", () => {
		const md = serializeToMarkdown(
			[session("a", 'Say "hi": now')],
			"single",
		);
		expect(parseSessionArchiveDetailed(md).sessions[0].title).toBe(
			'Say "hi": now',
		);
	});

	it("skips chats exported without messages, like JSON does", () => {
		const gone = {
			...session("g", "Unreadable"),
			messages: [],
			messageCount: 9,
			_messagesUnavailable: true,
		} as unknown as ChatSession;
		const md = serializeToMarkdown(
			[session("a", "Fine"), gone],
			"multiple",
		);
		const { sessions, skipped } = parseSessionArchiveDetailed(md);
		expect(sessions.map((s) => s.id)).toEqual(["a"]);
		expect(skipped).toEqual([
			{ id: "g", title: "Unreadable", expectedMessages: 9 },
		]);
	});

	it("still reads older Markdown exports that have no frontmatter", () => {
		const md = serializeToMarkdown([session("a", "Old style")], "single");
		const legacy = md.slice(md.indexOf("# Old style"));
		const { sessions } = parseSessionArchiveDetailed(legacy);
		expect(sessions[0].title).toBe("Old style");
		expect(sessions[0].id).not.toBe("a");
		expect(sessions[0].messages).toHaveLength(2);
		expect(sessions[0].createdAt).toBe(Date.UTC(2026, 0, 1, 10));
	});

	it("does not treat unrelated frontmatter as a chat export", () => {
		expect(() =>
			parseSessionArchiveDetailed(
				"---\ntags: [a]\n---\n# Note\n\nText\n",
			),
		).toThrow(/not a Chat Lab chat export/);
	});

	it("keeps a quoted session heading inside a single chat's message", () => {
		const chat = session("a", "Single chat");
		chat.messages[0].content =
			"Look:\n\n## Session 2: Embedded example\n\nend";
		const { sessions } = parseSessionArchiveDetailed(
			serializeToMarkdown([chat], "single"),
			"fallback",
		);
		expect(sessions).toHaveLength(1);
		expect(sessions[0].messages[0].content).toBe(
			"Look:\n\n## Session 2: Embedded example\n\nend",
		);
	});

	it("ignores session and message headings quoted in code fences", () => {
		const first = session("a", "First");
		first.messages[0].content =
			"```md\n## Session 2: Fake\n\n### 9. 👤 User\n*x*\n```";
		const { sessions } = parseSessionArchiveDetailed(
			serializeToMarkdown([first, session("b", "Second")], "multiple"),
			"fallback",
		);
		expect(sessions.map((chat) => chat.id)).toEqual(["a", "b"]);
		expect(sessions[0].messages).toHaveLength(2);
		expect(sessions[0].messages[0].content).toContain("## Session 2: Fake");
	});

	it("does not import the debug telemetry appendix as message text", () => {
		const options = {
			debugMode: true,
			debugTelemetry: DEFAULT_SETTINGS.debugTelemetry,
		};
		const withAppendix = serializeToMarkdown(
			[session("a", "Single chat")],
			"single",
			options,
		);
		expect(withAppendix).toContain("## Debug telemetry");
		for (const md of [
			withAppendix,
			serializeToMarkdown(
				[session("a", "One"), session("b", "Two")],
				"multiple",
				options,
			),
		]) {
			const { sessions } = parseSessionArchiveDetailed(md, "fallback");
			const last = sessions[sessions.length - 1].messages.at(-1);
			expect(last?.content).toBe(
				"Answer with a rule below\n\n---\n\nand more.",
			);
		}
	});
});
