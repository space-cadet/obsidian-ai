import { ChatSession, ChatMessage } from "../types";
import type { DebugTelemetrySettings } from "../settings";
import {
	MESSAGES_UNAVAILABLE_FIELD,
	needsMessageResolution,
	resolveSingleSessionForExport,
	type ExportResolutionFailure,
	type PeekSessionMessages,
} from "./resolve";
import { buildFrontmatter } from "./frontmatter";

export type ExportScope = "single" | "multiple" | "all";
export type ExportFormat = "md" | "json" | "jsonl";

export interface ChatExportOptions {
	debugMode?: boolean;
	debugTelemetry?: DebugTelemetrySettings;
}

export type ChatExportRequest =
	| {
			kind: "sessions";
			sessions: ChatSession[];
			scope: ExportScope;
			format: ExportFormat;
			options?: ChatExportOptions;
	  }
	| {
			kind: "messages";
			messages: ChatMessage[];
			format: "md";
	  };

/** Drop in-memory-only bookkeeping before serialization. */
function toExportSession(session: ChatSession): ChatSession {
	const { hydrated: _hydrated, ...rest } = session;
	return rest as ChatSession;
}

function getToolParts(message: ChatMessage) {
	if (message.contentParts?.length) {
		return message.contentParts.filter((part) => part.type === "tool_call");
	}
	return (message.toolCalls ?? []).map((entry) => ({
		type: "tool_call" as const,
		call: entry.call,
		result: entry.result,
	}));
}

function buildSessionDebugTelemetry(
	session: ChatSession,
	fields: DebugTelemetrySettings,
): Record<string, unknown> {
	const sessionTelemetry: Record<string, unknown> = {
		sessionId: session.id,
		messages: session.messages.map((message, index) => {
			const telemetry: Record<string, unknown> = {
				messageId: message.id,
				index,
				role: message.role,
			};

			if (fields.includeProviderUsage && message.providerUsage) {
				telemetry.providerUsage = message.providerUsage;
			}
			if (fields.includeRequestEstimates) {
				telemetry.messageEstimatedTokens = message.estimatedTokens;
				telemetry.requestTokenEstimate = message.requestTokenEstimate;
			}
			if (
				fields.includeRequestBreakdown &&
				message.agentStepTelemetry
			) {
				telemetry.agentSteps = message.agentStepTelemetry.map(
					(step) => {
						const stepTelemetry: Record<string, unknown> = {
							step: step.step,
						};
						if (fields.includeRequestEstimates) {
							stepTelemetry.requestTokenEstimate =
								step.requestTokenEstimate;
							stepTelemetry.toolSchemaTokens =
								step.toolSchemaTokens;
							stepTelemetry.historyTokens = step.historyTokens;
							stepTelemetry.continuationTokens =
								step.continuationTokens;
							stepTelemetry.toolResultTokens =
								step.toolResultTokens;
						}
						if (
							fields.includeProviderUsage &&
							step.providerUsage
						) {
							stepTelemetry.providerUsage = step.providerUsage;
						}
						return stepTelemetry;
					},
				);
			}
			if (fields.includeToolDetails) {
				telemetry.toolCalls = getToolParts(message).map((part) => ({
					callId: part.call.toolCallId,
					toolName: part.call.toolName,
					args: part.call.args,
					result: part.result
						? {
								ok: !part.result.error,
								resultChars: part.result.error
									? undefined
									: (part.result.content ?? "").length,
								error: part.result.error,
								hasMore: part.result.has_more,
							}
						: undefined,
				}));
			}
			if (fields.includeContextMetadata && message.contextItems) {
				telemetry.contextItems = message.contextItems;
			}
			if (fields.includeModelTiming) {
				telemetry.modelName = message.modelName;
				telemetry.responseTimeMs = message.responseTimeMs;
			}

			return telemetry;
		}),
	};

	const compaction = session.compactionMetadata;
	if (compaction) {
		const compactionTelemetry: Record<string, unknown> = {
			sourceMessageCount: compaction.sourceMessageIds.length,
			sourceToolCallCount: compaction.sourceToolCallIds.length,
			summarizedThroughMessageId: compaction.summarizedThroughMessageId,
			createdAt: compaction.createdAt,
		};
		if (fields.includeRequestEstimates) {
			compactionTelemetry.requestTokenEstimate =
				compaction.telemetry?.requestTokenEstimate;
		}
		if (
			fields.includeProviderUsage &&
			compaction.telemetry?.providerUsage
		) {
			compactionTelemetry.providerUsage =
				compaction.telemetry.providerUsage;
		}
		if (fields.includeModelTiming) {
			compactionTelemetry.model = compaction.model;
			compactionTelemetry.responseTimeMs =
				compaction.telemetry?.responseTimeMs;
		}
		if (fields.includeContextMetadata) {
			compactionTelemetry.sourceMessageIds = compaction.sourceMessageIds;
			compactionTelemetry.sourceToolCallIds =
				compaction.sourceToolCallIds;
		}
		sessionTelemetry.compaction = compactionTelemetry;
	}

	return sessionTelemetry;
}

/** Build export-only telemetry without copying complete tool result content. */
function buildDebugTelemetry(
	sessions: ChatSession[],
	options?: ChatExportOptions,
) {
	if (!options?.debugMode || !options.debugTelemetry) return undefined;

	const fields = options.debugTelemetry;
	return {
		enabled: true,
		included: { ...fields },
		sessions: sessions.map((session) =>
			buildSessionDebugTelemetry(session, fields),
		),
	};
}

function formatTimestamp(ts: number): string {
	return new Date(ts).toISOString();
}

function formatDate(ts: number): string {
	return new Date(ts).toLocaleString();
}

function formatDateForFilename(ts: number): string {
	const d = new Date(ts);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}_${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
}

/** --- Markdown export --- */

export function messageToMarkdown(msg: ChatMessage, index: number): string {
	const roleLabel = msg.role === "user" ? "👤 User" : "🤖 Assistant";
	const ts = formatTimestamp(msg.timestamp);
	const modelTag = msg.modelName ? ` *(model: ${msg.modelName})*` : "";
	const errorTag = msg.isError ? " *(error)*" : "";
	const agentTag = msg.agentName ? ` *(agent: ${msg.agentName})*` : "";

	let body = msg.content;

	// If there are content parts (tool calls interleaved), render them
	if (msg.contentParts && msg.contentParts.length > 0) {
		body = msg.contentParts
			.map((part) => {
				if (part.type === "text") {
					return part.content;
				}
				if (part.type === "tool_call") {
					const call = part.call;
					const result = part.result;
					let toolBlock = `\n\n---\n**🔧 Tool call:** \`${call.toolName}\`\n\n\`\`\`json\n${JSON.stringify(call.args, null, 2)}\n\`\`\`\n`;
					if (result) {
						toolBlock += `\n**Result:**\n\n\`\`\`${result.error ? "error" : "text"}\n${result.error ?? result.content ?? "(no output)"}\n\`\`\`\n`;
					}
					toolBlock += `---\n`;
					return toolBlock;
				}
				return "";
			})
			.join("");
	}

	// Also append inline tool calls not in contentParts
	if (msg.toolCalls && msg.toolCalls.length > 0 && !msg.contentParts) {
		for (const tc of msg.toolCalls) {
			body += `\n\n---\n**🔧 Tool call:** \`${tc.call.toolName}\`\n\n\`\`\`json\n${JSON.stringify(tc.call.args, null, 2)}\n\`\`\`\n`;
			if (tc.result) {
				body += `\n**Result:**\n\n\`\`\`${tc.result.error ? "error" : "text"}\n${tc.result.error ?? tc.result.content ?? "(no output)"}\n\`\`\`\n`;
			}
			body += `---\n`;
		}
	}

	return `### ${index + 1}. ${roleLabel}${modelTag}${agentTag}${errorTag}\n*${ts}*\n\n${body}\n`;
}

/** Serialize an ordered subset of messages using the same Markdown format as chat exports. */
export function serializeMessagesToMarkdown(messages: ChatMessage[]): string {
	return (
		messages
			.map((message, index) => messageToMarkdown(message, index))
			.join("\n---\n\n") + "\n"
	);
}

function messageCountLabel(session: ChatSession): string {
	if (
		(session as unknown as Record<string, unknown>)[
			MESSAGES_UNAVAILABLE_FIELD
		]
	) {
		return `unavailable (${session.messageCount ?? 0} stored messages could not be read)`;
	}
	return String(session.messages.length);
}

function sessionToMarkdown(session: ChatSession): string {
	const title = session.title || `Chat ${formatDate(session.createdAt)}`;
	const tags = sessionTagsToMarkdown(session.tags);
	const header = `# ${title}\n\n*Created:* ${formatDate(session.createdAt)}  \n*Updated:* ${formatDate(session.updatedAt)}  \n*Messages:* ${messageCountLabel(session)}${tags}\n\n---\n\n`;
	const body = session.messages
		.map((m, i) => messageToMarkdown(m, i))
		.join("\n---\n\n");
	return header + body + "\n";
}

function debugTelemetryToMarkdown(
	sessions: ChatSession[],
	options?: ChatExportOptions,
): string {
	const telemetry = buildDebugTelemetry(sessions, options);
	return telemetry
		? `\n## Debug telemetry\n\n\`\`\`json\n${JSON.stringify(telemetry, null, 2)}\n\`\`\`\n`
		: "";
}

function sessionTagsToMarkdown(tags?: string[]): string {
	return tags?.length ? `  \n*Tags:* ${JSON.stringify(tags)}` : "";
}

export function serializeToMarkdown(
	sessions: ChatSession[],
	scope: ExportScope,
	options?: ChatExportOptions,
): string {
	if (scope === "single" && sessions.length === 1) {
		return (
			buildFrontmatter(sessions, true) +
			sessionToMarkdown(sessions[0]) +
			debugTelemetryToMarkdown(sessions, options)
		);
	}

	const header = `# Exported Chat Sessions\n\n*Exported:* ${formatDate(Date.now())}  \n*Total sessions:* ${sessions.length}  \n*Total messages:* ${sessions.reduce((sum, s) => sum + s.messages.length, 0)}\n\n---\n\n`;
	const body = sessions
		.map((session, idx) => {
			const title =
				session.title || `Chat ${formatDate(session.createdAt)}`;
			const tags = sessionTagsToMarkdown(session.tags);
			return `## Session ${idx + 1}: ${title}\n\n*Created:* ${formatDate(session.createdAt)}  \n*Messages:* ${messageCountLabel(session)}${tags}\n\n${session.messages.map((m, i) => messageToMarkdown(m, i)).join("\n---\n\n")}`;
		})
		.join("\n\n---\n\n");
	return (
		buildFrontmatter(sessions, false) +
		header +
		body +
		debugTelemetryToMarkdown(sessions, options) +
		"\n"
	);
}

/** --- JSON export --- */

export function serializeToJSON(
	sessions: ChatSession[],
	scope: ExportScope,
	options?: ChatExportOptions,
): string {
	const telemetry = buildDebugTelemetry(sessions, options);
	if (scope === "single" && sessions.length === 1) {
		return JSON.stringify(
			telemetry
				? { ...sessions[0], _debugTelemetry: telemetry }
				: sessions[0],
			null,
			2,
		);
	}
	return JSON.stringify(
		{
			_exportedAt: new Date().toISOString(),
			_exportVersion: "1.0",
			count: sessions.length,
			totalMessages: sessions.reduce(
				(sum, s) => sum + s.messages.length,
				0,
			),
			sessions,
			...(telemetry ? { _debugTelemetry: telemetry } : {}),
		},
		null,
		2,
	);
}

/** --- JSONL export --- */

export function serializeToJSONL(
	sessions: ChatSession[],
	scope: ExportScope,
	options?: ChatExportOptions,
): string {
	const telemetry = buildDebugTelemetry(sessions, options);
	if (scope === "single" && sessions.length === 1) {
		// Keep one message per line while carrying session metadata on the first
		// row so tags and other session fields survive a JSONL export/import.
		const { messages, ...sessionMetadata } = sessions[0];
		if (messages.length === 0) {
			return (
				JSON.stringify({
					_recordType: "session",
					_sessionMetadata: sessionMetadata,
				}) + "\n"
			);
		}
		return (
			messages
				.map((m, index) =>
					JSON.stringify({
						...m,
						...(index === 0
							? { _sessionMetadata: sessionMetadata }
							: {}),
						...(telemetry
							? {
									_debugTelemetry: (
										telemetry.sessions[0] as any
									).messages[index],
								}
							: {}),
					}),
				)
				.join("\n") + "\n"
		);
	}

	// For multiple/all sessions, each line is one session (with messages nested)
	return (
		sessions
			.map((s, index) =>
				JSON.stringify(
					telemetry
						? {
								...s,
								_debugTelemetry: telemetry.sessions[index],
							}
						: s,
				),
			)
			.join("\n") + "\n"
	);
}

/**
 * Canonical serialization entry point for all chat copy and export actions.
 * UI callers select a destination (clipboard or vault); this function owns
 * consistent formatting for every supported export shape.
 */
export function serializeChatExport(request: ChatExportRequest): string {
	if (request.kind === "messages") {
		return serializeMessagesToMarkdown(request.messages);
	}

	const sessions = request.sessions.map(toExportSession);
	switch (request.format) {
		case "md":
			return serializeToMarkdown(
				sessions,
				request.scope,
				request.options,
			);
		case "json":
			return serializeToJSON(sessions, request.scope, request.options);
		case "jsonl":
			return serializeToJSONL(sessions, request.scope, request.options);
	}
}

export interface StreamingExportSink {
	write: (chunk: string) => Promise<void>;
	append: (chunk: string) => Promise<void>;
}

export interface StreamChatExportParams {
	sessions: ChatSession[];
	scope: ExportScope;
	format: ExportFormat;
	sink: StreamingExportSink;
	options?: ChatExportOptions;
	peekSessionMessages?: PeekSessionMessages;
	onProgress?: (completed: number, total: number) => void;
	yieldBetweenSessions?: () => Promise<void>;
}

export interface StreamChatExportResult {
	failed: ExportResolutionFailure[];
}

const defaultYield = () =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, 0);
	});

function getSessionMessageCount(session: ChatSession): number {
	return session.hydrated !== false &&
		(session.messages.length > 0 || session.messageCount == null)
		? session.messages.length
		: (session.messageCount ?? session.messages.length);
}

function isUnavailableSession(session: ChatSession): boolean {
	return Boolean(
		(session as unknown as Record<string, unknown>)[
			MESSAGES_UNAVAILABLE_FIELD
		],
	);
}

/**
 * Stream chat sessions incrementally to a write/append sink so large bulk
 * exports never materialize a single multi-megabyte string in memory or hold
 * every unhydrated session's messages in RAM at once. Preserves Markdown YAML
 * frontmatter, strips `hydrated`, marks unreadable sessions with
 * `_messagesUnavailable`, and returns any resolution failures.
 */
export async function streamChatExportToSink({
	sessions,
	scope,
	format,
	sink,
	options,
	peekSessionMessages,
	onProgress,
	yieldBetweenSessions = defaultYield,
}: StreamChatExportParams): Promise<StreamChatExportResult> {
	const total = sessions.length;
	const failed: ExportResolutionFailure[] = [];
	const telemetryFields =
		options?.debugMode && options.debugTelemetry
			? options.debugTelemetry
			: undefined;

	if (scope === "single" && total === 1) {
		const single = await resolveSingleSessionForExport(
			sessions[0],
			peekSessionMessages,
		);
		if (single.failure) failed.push(single.failure);
		const clean = toExportSession(single.session);

		if (format === "md") {
			const title = clean.title || `Chat ${formatDate(clean.createdAt)}`;
			const tags = sessionTagsToMarkdown(clean.tags);
			const header =
				buildFrontmatter([clean], true) +
				`# ${title}\n\n*Created:* ${formatDate(clean.createdAt)}  \n*Updated:* ${formatDate(clean.updatedAt)}  \n*Messages:* ${messageCountLabel(clean)}${tags}\n\n---\n\n`;
			await sink.write(header);
			for (let m = 0; m < clean.messages.length; m++) {
				const msgPrefix = m === 0 ? "" : "\n---\n\n";
				await sink.append(msgPrefix + messageToMarkdown(clean.messages[m], m));
			}
			const telemetryMd = debugTelemetryToMarkdown([clean], options);
			await sink.append("\n" + telemetryMd);
			onProgress?.(1, 1);
			return { failed };
		}

		if (format === "jsonl") {
			const { messages, ...sessionMetadata } = clean;
			if (messages.length === 0) {
				await sink.write(
					JSON.stringify({
						_recordType: "session",
						_sessionMetadata: sessionMetadata,
					}) + "\n",
				);
			} else {
				const sessionTelemetry = telemetryFields
					? (buildSessionDebugTelemetry(clean, telemetryFields) as {
							messages: unknown[];
						})
					: undefined;
				for (let m = 0; m < messages.length; m++) {
					const line =
						JSON.stringify({
							...messages[m],
							...(m === 0
								? { _sessionMetadata: sessionMetadata }
								: {}),
							...(sessionTelemetry
								? {
										_debugTelemetry:
											sessionTelemetry.messages[m],
									}
								: {}),
						}) + "\n";
					if (m === 0) await sink.write(line);
					else await sink.append(line);
				}
			}
			onProgress?.(1, 1);
			return { failed };
		}

		await sink.write(serializeToJSON([clean], "single", options));
		onProgress?.(1, 1);
		return { failed };
	}

	if (format === "jsonl") {
		let wroteAny = false;
		for (let i = 0; i < total; i++) {
			const single = await resolveSingleSessionForExport(
				sessions[i],
				peekSessionMessages,
			);
			if (single.failure) failed.push(single.failure);
			const clean = toExportSession(single.session);
			const lineObj = telemetryFields
				? {
						...clean,
						_debugTelemetry: buildSessionDebugTelemetry(
							clean,
							telemetryFields,
						),
					}
				: clean;
			const chunk = JSON.stringify(lineObj) + "\n";
			if (!wroteAny) {
				await sink.write(chunk);
				wroteAny = true;
			} else {
				await sink.append(chunk);
			}
			onProgress?.(i + 1, total);
			if (i + 1 < total) await yieldBetweenSessions();
		}
		if (!wroteAny) {
			await sink.write("");
		}
		return { failed };
	}

	if (format === "json") {
		const totalMessages = sessions.reduce(
			(sum, s) => sum + getSessionMessageCount(s),
			0,
		);
		const telemetrySessions: Record<string, unknown>[] = [];
		const header = `{"_exportedAt":${JSON.stringify(new Date().toISOString())},"_exportVersion":"1.0","count":${total},"totalMessages":${totalMessages},"sessions":[`;
		await sink.write(header);
		for (let i = 0; i < total; i++) {
			const single = await resolveSingleSessionForExport(
				sessions[i],
				peekSessionMessages,
			);
			if (single.failure) failed.push(single.failure);
			const clean = toExportSession(single.session);
			if (telemetryFields) {
				telemetrySessions.push(
					buildSessionDebugTelemetry(clean, telemetryFields),
				);
			}
			const prefix = i === 0 ? "" : ",\n";
			await sink.append(prefix + JSON.stringify(clean));
			onProgress?.(i + 1, total);
			if (i + 1 < total) await yieldBetweenSessions();
		}
		if (telemetryFields) {
			const telemetry = {
				enabled: true,
				included: { ...telemetryFields },
				sessions: telemetrySessions,
			};
			await sink.append(
				`],"_debugTelemetry":${JSON.stringify(telemetry)}}`,
			);
		} else {
			await sink.append("]}");
		}
		return { failed };
	}

	// Multi-session Markdown: lightweight metadata preflight (O(1) memory,
	// dropping message arrays immediately) so YAML frontmatter accurately marks
	// any unreadable chats and message counts before streaming the body.
	const metaSessions: ChatSession[] = [];
	const failedIds = new Set<string>();
	let totalMessages = 0;
	for (let i = 0; i < total; i++) {
		const session = sessions[i];
		if (!needsMessageResolution(session)) {
			const clean = toExportSession(session);
			totalMessages += clean.messages.length;
			metaSessions.push({
				...clean,
				messages: [],
				messageCount: clean.messages.length,
			});
			continue;
		}
		const single = await resolveSingleSessionForExport(
			session,
			peekSessionMessages,
		);
		if (single.failure) {
			failed.push(single.failure);
			failedIds.add(session.id);
		}
		const clean = toExportSession(single.session);
		const count = single.failure
			? (session.messageCount ?? 0)
			: clean.messages.length;
		if (!single.failure) totalMessages += count;
		metaSessions.push({
			...clean,
			messages: [],
			messageCount: count,
		});
		if (i + 1 < total) await yieldBetweenSessions();
	}

	const telemetrySessions: Record<string, unknown>[] = [];
	const header =
		buildFrontmatter(metaSessions, false) +
		`# Exported Chat Sessions\n\n*Exported:* ${formatDate(Date.now())}  \n*Total sessions:* ${total}  \n*Total messages:* ${totalMessages}\n\n---\n\n`;
	await sink.write(header);

	for (let i = 0; i < total; i++) {
		const meta = metaSessions[i];
		let resolved: ChatSession;
		if (isUnavailableSession(meta)) {
			resolved = meta;
		} else if (!needsMessageResolution(sessions[i])) {
			resolved = toExportSession(sessions[i]);
		} else {
			const single = await resolveSingleSessionForExport(
				sessions[i],
				peekSessionMessages,
			);
			if (single.failure && !failedIds.has(sessions[i].id)) {
				failed.push(single.failure);
				failedIds.add(sessions[i].id);
			}
			resolved = toExportSession(single.session);
		}
		if (telemetryFields) {
			telemetrySessions.push(
				buildSessionDebugTelemetry(resolved, telemetryFields),
			);
		}
		const title = resolved.title || `Chat ${formatDate(resolved.createdAt)}`;
		const tags = sessionTagsToMarkdown(resolved.tags);
		const sessionPrefix = i === 0 ? "" : "\n\n---\n\n";
		await sink.append(
			`${sessionPrefix}## Session ${i + 1}: ${title}\n\n*Created:* ${formatDate(resolved.createdAt)}  \n*Messages:* ${messageCountLabel(resolved)}${tags}\n\n`,
		);
		for (let m = 0; m < resolved.messages.length; m++) {
			const msgPrefix = m === 0 ? "" : "\n---\n\n";
			await sink.append(
				msgPrefix + messageToMarkdown(resolved.messages[m], m),
			);
		}
		onProgress?.(i + 1, total);
		if (i + 1 < total) await yieldBetweenSessions();
	}

	if (telemetryFields) {
		const telemetry = {
			enabled: true,
			included: { ...telemetryFields },
			sessions: telemetrySessions,
		};
		await sink.append(
			`\n## Debug telemetry\n\n\`\`\`json\n${JSON.stringify(telemetry, null, 2)}\n\`\`\`\n\n`,
		);
	} else {
		await sink.append("\n");
	}
	return { failed };
}

/** --- Filename generation --- */

export function generateFilename(
	scope: ExportScope,
	format: "md" | "json" | "jsonl",
	sessionTitle?: string,
	appendTimestamp = false,
): string {
	const ts = appendTimestamp ? `_${formatDateForFilename(Date.now())}` : "";
	const ext = format;
	switch (scope) {
		case "single":
			return `${sanitizeFilename(sessionTitle || "chat")}${ts}.${ext}`;
		case "multiple":
			return `chats_export${ts}.${ext}`;
		case "all":
			return `all_chats_export${ts}.${ext}`;
	}
}

function sanitizeFilename(name: string): string {
	return (
		name
			.replace(/[<>:"/\\|?*\x00-\x1f]/g, "-")
			.replace(/\s+/g, "_")
			.replace(/_+/g, "_")
			.replace(/^-+|-+$/g, "")
			.slice(0, 80) || "chat"
	);
}
