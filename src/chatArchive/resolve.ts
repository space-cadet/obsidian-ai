import type { ChatMessage, ChatSession } from "../types";

/** Pure read of one session's on-disk messages that leaves lazy-hydration
	state untouched (plugin.peekSessionMessages). */
export type PeekSessionMessages = (sessionId: string) => Promise<ChatMessage[]>;

export interface ExportResolutionFailure {
	id: string;
	title: string;
	expectedMessages: number;
	reason: string;
}

export interface ResolvedExportSessions {
	sessions: ChatSession[];
	failed: ExportResolutionFailure[];
}

/** Export-only marker on a session whose messages could not be read. */
export const MESSAGES_UNAVAILABLE_FIELD = "_messagesUnavailable";

function needsMessageResolution(session: ChatSession): boolean {
	return (
		session.hydrated === false ||
		(session.messages.length === 0 && (session.messageCount ?? 0) > 0)
	);
}

/**
 * Fill in messages for sessions that are still index-only (never opened this
 * Obsidian session) before serializing. Uses a pure peek, so no session is
 * marked hydrated or dirty and nothing is re-saved or synced; the resolved
 * copies live only for the duration of the export. Sessions whose message
 * file cannot be read keep their metadata and are reported in `failed`.
 */
export async function resolveSessionsForExport(
	sessions: ChatSession[],
	peek: PeekSessionMessages | undefined,
): Promise<ResolvedExportSessions> {
	const failed: ExportResolutionFailure[] = [];
	const resolved: ChatSession[] = [];
	for (const session of sessions) {
		if (!needsMessageResolution(session)) {
			resolved.push(session);
			continue;
		}
		const expectedMessages = session.messageCount ?? 0;
		let messages: ChatMessage[] = [];
		let reason = "message file is missing or empty";
		if (!peek) {
			reason = "message storage is unavailable";
		} else {
			try {
				messages = await peek(session.id);
			} catch (error) {
				reason = `read failed: ${(error as Error)?.message ?? String(error)}`;
				messages = [];
			}
		}
		if (messages.length > 0) {
			resolved.push({
				...session,
				messages,
				messageCount: messages.length,
			});
			continue;
		}
		if (expectedMessages === 0) {
			// Genuinely empty chat: nothing to recover.
			resolved.push(session);
			continue;
		}
		failed.push({
			id: session.id,
			title: session.title || session.id,
			expectedMessages,
			reason,
		});
		resolved.push({
			...session,
			[MESSAGES_UNAVAILABLE_FIELD]: true,
		} as ChatSession);
	}
	return { sessions: resolved, failed };
}

/** User-facing summary of chats exported without their messages. */
export function describeExportFailures(
	failed: ExportResolutionFailure[],
): string | null {
	if (failed.length === 0) return null;
	const names = failed
		.map((f) => `"${f.title}" (${f.expectedMessages} messages)`)
		.join(", ");
	return `${failed.length} chat${failed.length === 1 ? "" : "s"} exported without messages (could not read message file): ${names}`;
}
