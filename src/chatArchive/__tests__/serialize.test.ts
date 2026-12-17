import { describe, expect, it, vi } from "vitest";
import type { ChatSession } from "../../types";
import { DEFAULT_SETTINGS } from "../../settings";
import {
	serializeChatExport,
	serializeToJSON,
	streamChatExportToSink,
} from "../serialize";

const session: ChatSession = {
	id: "session-1",
	title: "Debug export",
	createdAt: 1,
	updatedAt: 2,
	contextItems: [
		{
			type: "note",
			path: "Notes/example.md",
			name: "example",
			id: "context-1",
		},
	],
	messages: [
		{
			id: "message-1",
			role: "assistant",
			content: "Done",
			timestamp: 2,
			estimatedTokens: 12,
			requestTokenEstimate: 34,
			providerUsage: {
				inputTokens: 30,
				outputTokens: 4,
				totalTokens: 34,
			},
			modelName: "test-model",
			responseTimeMs: 120,
			agentStepTelemetry: [
				{
					step: 0,
					requestTokenEstimate: 100,
					toolSchemaTokens: 30,
					historyTokens: 20,
					continuationTokens: 0,
					toolResultTokens: 8,
					providerUsage: {
						inputTokens: 90,
						outputTokens: 10,
						totalTokens: 100,
					},
				},
			],
			contextItems: [
				{
					type: "note",
					path: "Notes/example.md",
					name: "example",
					id: "context-1",
				},
			],
			contentParts: [
				{
					type: "tool_call",
					call: {
						toolCallId: "call-1",
						toolName: "read_note",
						args: { path: "Notes/example.md" },
					},
					result: { content: "abc" },
				},
			],
		},
	],
};

describe("chat debug telemetry export", () => {
	it("does not add telemetry when debug mode is disabled", () => {
		const exported = JSON.parse(
			serializeToJSON([session], "single", {
				debugMode: false,
				debugTelemetry: DEFAULT_SETTINGS.debugTelemetry,
			}),
		);

		expect(exported._debugTelemetry).toBeUndefined();
	});

	it("includes only the selected telemetry fields", () => {
		const exported = JSON.parse(
			serializeToJSON([session], "single", {
				debugMode: true,
				debugTelemetry: {
					...DEFAULT_SETTINGS.debugTelemetry,
					includeProviderUsage: false,
					includeRequestEstimates: true,
					includeRequestBreakdown: false,
					includeToolDetails: false,
					includeContextMetadata: true,
					includeModelTiming: false,
				},
			}),
		);

		const message = exported._debugTelemetry.sessions[0].messages[0];
		expect(message.providerUsage).toBeUndefined();
		expect(message.requestTokenEstimate).toBe(34);
		expect(message.contextItems).toHaveLength(1);
		expect(message.toolCalls).toBeUndefined();
		expect(message.modelName).toBeUndefined();
		expect(message.agentSteps).toBeUndefined();
	});

	it("includes per-step request breakdown when selected", () => {
		const exported = JSON.parse(
			serializeToJSON([session], "single", {
				debugMode: true,
				debugTelemetry: {
					...DEFAULT_SETTINGS.debugTelemetry,
					includeRequestBreakdown: true,
				},
			}),
		);

		const step =
			exported._debugTelemetry.sessions[0].messages[0].agentSteps[0];
		expect(step).toMatchObject({
			step: 0,
			requestTokenEstimate: 100,
			toolSchemaTokens: 30,
			historyTokens: 20,
			continuationTokens: 0,
			toolResultTokens: 8,
			providerUsage: {
				inputTokens: 90,
				outputTokens: 10,
				totalTokens: 100,
			},
		});
	});

	it("exports compaction accounting separately from message telemetry", () => {
		const compactedSession: ChatSession = {
			...session,
			compactionMetadata: {
				version: 1,
				sourceMessageIds: ["old-message"],
				sourceToolCallIds: ["old-call"],
				summarizedThroughMessageId: "old-message",
				sourceFingerprint: "fnv1a:11111111",
				transcriptFingerprint: "fnv1a:22222222",
				summary: {
					keyDecisions: [],
					toolResults: [],
					userIntent: [],
					openQuestions: [],
				},
				createdAt: 3,
				model: "compaction-model",
				telemetry: {
					requestTokenEstimate: 950,
					providerUsage: {
						inputTokens: 800,
						outputTokens: 150,
						totalTokens: 950,
					},
					responseTimeMs: 200,
				},
			},
		};
		const exported = JSON.parse(
			serializeToJSON([compactedSession], "single", {
				debugMode: true,
				debugTelemetry: DEFAULT_SETTINGS.debugTelemetry,
			}),
		);

		expect(exported._debugTelemetry.sessions[0].compaction).toMatchObject({
			sourceMessageCount: 1,
			sourceToolCallCount: 1,
			requestTokenEstimate: 950,
			providerUsage: { totalTokens: 950 },
			model: "compaction-model",
			responseTimeMs: 200,
		});
	});

	it("uses one serializer entry point for session and selected-message copy", () => {
		const sessionExport = serializeChatExport({
			kind: "sessions",
			sessions: [session],
			scope: "single",
			format: "json",
		});
		const selectedMessages = serializeChatExport({
			kind: "messages",
			messages: session.messages,
			format: "md",
		});

		expect(JSON.parse(sessionExport).id).toBe(session.id);
		expect(selectedMessages).toContain("🤖 Assistant");
	});
});

describe("streamChatExportToSink", () => {
	const makeSink = () => {
		const writes: string[] = [];
		const appends: string[] = [];
		return {
			writes,
			appends,
			sink: {
				write: async (chunk: string) => {
					writes.push(chunk);
				},
				append: async (chunk: string) => {
					appends.push(chunk);
				},
			},
			getOutput: () => writes.join("") + appends.join(""),
		};
	};

	const unhydratedSession: ChatSession = {
		id: "session-2",
		title: "Unhydrated chat",
		createdAt: 10,
		updatedAt: 20,
		contextItems: [],
		hydrated: false,
		messageCount: 1,
		messages: [],
	};

	const peekedMessages = [
		{
			id: "m-peek-1",
			role: "user" as const,
			content: "Hello from disk",
			timestamp: 15,
		},
	];

	it("streams valid JSON incrementally, peeks unhydrated sessions, and reports progress", async () => {
		const { sink, writes, appends, getOutput } = makeSink();
		const peekSessionMessages = vi.fn().mockResolvedValue(peekedMessages);
		const onProgress = vi.fn();
		const yieldBetweenSessions = vi.fn().mockResolvedValue(undefined);

		await streamChatExportToSink({
			sessions: [session, unhydratedSession],
			scope: "all",
			format: "json",
			sink,
			peekSessionMessages,
			onProgress,
			yieldBetweenSessions,
		});

		expect(writes).toHaveLength(1);
		expect(appends.length).toBeGreaterThanOrEqual(2);
		expect(peekSessionMessages).toHaveBeenCalledTimes(1);
		expect(peekSessionMessages).toHaveBeenCalledWith("session-2");
		expect(onProgress).toHaveBeenNthCalledWith(1, 1, 2);
		expect(onProgress).toHaveBeenNthCalledWith(2, 2, 2);
		expect(yieldBetweenSessions).toHaveBeenCalledTimes(1);

		const parsed = JSON.parse(getOutput());
		expect(parsed.count).toBe(2);
		expect(parsed.totalMessages).toBe(2);
		expect(parsed.sessions).toHaveLength(2);
		expect(parsed.sessions[1].messages).toHaveLength(1);
		expect(parsed.sessions[1].messages[0].content).toBe("Hello from disk");
	});

	it("streams JSONL one session per write/append call", async () => {
		const { sink, writes, appends, getOutput } = makeSink();
		const peekSessionMessages = vi.fn().mockResolvedValue(peekedMessages);

		await streamChatExportToSink({
			sessions: [session, unhydratedSession],
			scope: "all",
			format: "jsonl",
			sink,
			peekSessionMessages,
			options: {
				debugMode: true,
				debugTelemetry: DEFAULT_SETTINGS.debugTelemetry,
			},
			yieldBetweenSessions: async () => {},
		});

		expect(writes).toHaveLength(1);
		expect(appends).toHaveLength(1);
		const lines = getOutput().trim().split("\n");
		expect(lines).toHaveLength(2);
		expect(JSON.parse(lines[0])._debugTelemetry.sessionId).toBe(
			"session-1",
		);
		expect(JSON.parse(lines[1]).messages[0].content).toBe(
			"Hello from disk",
		);
	});

	it("streams Markdown incrementally per message", async () => {
		const { sink, writes, appends, getOutput } = makeSink();
		const peekSessionMessages = vi.fn().mockResolvedValue(peekedMessages);

		await streamChatExportToSink({
			sessions: [session, unhydratedSession],
			scope: "all",
			format: "md",
			sink,
			peekSessionMessages,
			yieldBetweenSessions: async () => {},
		});

		expect(writes).toHaveLength(1);
		expect(appends.length).toBeGreaterThanOrEqual(4);
		const output = getOutput();
		expect(output).toContain("# Exported Chat Sessions");
		expect(output).toContain("chatlab: 1");
		expect(output).toContain("## Session 1: Debug export");
		expect(output).toContain("## Session 2: Unhydrated chat");
		expect(output).toContain("Hello from disk");
	});

	it("marks unreadable unhydrated sessions as unavailable and reports failures across formats", async () => {
		const unreadable: ChatSession = {
			id: "session-broken",
			title: "Broken backup",
			createdAt: 30,
			updatedAt: 40,
			contextItems: [],
			hydrated: false,
			messageCount: 4,
			messages: [],
		};
		const emptyPeek = vi.fn().mockResolvedValue([]);

		// JSON
		const jsonSink = makeSink();
		const jsonRes = await streamChatExportToSink({
			sessions: [session, unreadable],
			scope: "all",
			format: "json",
			sink: jsonSink.sink,
			peekSessionMessages: emptyPeek,
			yieldBetweenSessions: async () => {},
		});
		expect(jsonRes.failed).toHaveLength(1);
		expect(jsonRes.failed[0]).toMatchObject({
			id: "session-broken",
			title: "Broken backup",
			expectedMessages: 4,
		});
		const parsedJson = JSON.parse(jsonSink.getOutput());
		expect(parsedJson.sessions[1]._messagesUnavailable).toBe(true);
		expect(parsedJson.sessions[1]).not.toHaveProperty("hydrated");

		// Markdown with YAML frontmatter
		const mdSink = makeSink();
		const mdRes = await streamChatExportToSink({
			sessions: [session, unreadable],
			scope: "all",
			format: "md",
			sink: mdSink.sink,
			peekSessionMessages: emptyPeek,
			yieldBetweenSessions: async () => {},
		});
		expect(mdRes.failed).toHaveLength(1);
		const mdOut = mdSink.getOutput();
		expect(mdOut).toContain('"messagesUnavailable":true');
		expect(mdOut).toContain(
			"unavailable (4 stored messages could not be read)",
		);
	});
});
