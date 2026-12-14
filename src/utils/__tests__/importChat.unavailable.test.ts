import { describe, expect, it } from "vitest";
import {
	describeSkippedImports,
	parseSessionArchive,
	parseSessionArchiveDetailed,
} from "../importChat";

const good = {
	id: "good",
	title: "Readable chat",
	createdAt: 1,
	updatedAt: 2,
	contextItems: [],
	messages: [{ id: "m1", role: "user", content: "hi", timestamp: 1 }],
};
const missing = {
	id: "missing",
	title: "Unreadable chat",
	createdAt: 1,
	updatedAt: 2,
	contextItems: [],
	messages: [],
	messageCount: 16,
	_messagesUnavailable: true,
};

describe("import of chats exported without messages", () => {
	it("skips flagged chats in a JSON archive and reports them", () => {
		const text = JSON.stringify({ sessions: [good, missing] });
		const { sessions, skipped } = parseSessionArchiveDetailed(text);
		expect(sessions.map((s) => s.id)).toEqual(["good"]);
		expect(skipped).toEqual([
			{ id: "missing", title: "Unreadable chat", expectedMessages: 16 },
		]);
		expect(sessions[0]).not.toHaveProperty("_messagesUnavailable");
		expect(describeSkippedImports(skipped)).toContain(
			'"Unreadable chat" (16 messages)',
		);
		// Legacy entry point returns only the importable chats.
		expect(parseSessionArchive(text).map((s) => s.id)).toEqual(["good"]);
	});

	it("skips flagged chats in a multi-session JSONL archive", () => {
		const text = [good, missing].map((s) => JSON.stringify(s)).join("\n");
		const { sessions, skipped } = parseSessionArchiveDetailed(text);
		expect(sessions.map((s) => s.id)).toEqual(["good"]);
		expect(skipped.map((s) => s.id)).toEqual(["missing"]);
	});

	it("skips a flagged single-session JSONL metadata record", () => {
		const { messages: _m, ...metadata } = missing;
		const text = [
			JSON.stringify({
				_recordType: "session",
				_sessionMetadata: metadata,
			}),
			JSON.stringify(good),
		].join("\n");
		const { sessions, skipped } = parseSessionArchiveDetailed(text);
		expect(sessions.map((s) => s.id)).toEqual(["good"]);
		expect(skipped.map((s) => s.id)).toEqual(["missing"]);
	});

	it("fails clearly when every chat was exported without messages", () => {
		expect(() =>
			parseSessionArchiveDetailed(
				JSON.stringify({ sessions: [missing] }),
			),
		).toThrow(/None of the chats in this export contain messages/);
		expect(() =>
			parseSessionArchiveDetailed(JSON.stringify(missing)),
		).toThrow(/None of the chats/);
	});

	it("reports nothing when no chat was skipped", () => {
		const { skipped } = parseSessionArchiveDetailed(JSON.stringify(good));
		expect(skipped).toEqual([]);
		expect(describeSkippedImports(skipped)).toBeNull();
	});
});
