type SessionRecord = Record<string, unknown>;

const MESSAGE_HEADING =
	/^### \d+\. (👤 User|🤖 Assistant)([^\n]*)\n\*([^\n*]+)\*[ \t]*\n/gm;
const SESSION_HEADING = /^## Session \d+: (.*)$/gm;

/** True when the text looks like JSON or JSONL rather than Markdown. */
export function looksLikeJson(text: string): boolean {
	return /^[{[]/.test(text.replace(/^﻿/, "").trimStart());
}

function parseTags(header: string): string[] | undefined {
	const match = header.match(/^\*Tags:\* (\[.*\])\s*$/m);
	if (!match) return undefined;
	try {
		const tags: unknown = JSON.parse(match[1]);
		return Array.isArray(tags)
			? tags.filter((tag): tag is string => typeof tag === "string")
			: undefined;
	} catch {
		return undefined;
	}
}

/** Drop the "---" rule the exporter puts between messages and sessions. */
function trimSeparator(body: string): string {
	return body.replace(/\s*\n---\s*$/, "").replace(/\s+$/, "");
}

function parseMessages(section: string): SessionRecord[] {
	const headings = [...section.matchAll(MESSAGE_HEADING)];
	return headings.map((heading, index) => {
		const start = (heading.index ?? 0) + heading[0].length;
		const end = headings[index + 1]?.index ?? section.length;
		const extras = heading[2] ?? "";
		const model = extras.match(/\*\(model: ([^)]*)\)\*/)?.[1];
		const agent = extras.match(/\*\(agent: ([^)]*)\)\*/)?.[1];
		const stamp = Date.parse(heading[3].trim());
		const message: SessionRecord = {
			id: crypto.randomUUID(),
			role: heading[1].includes("User") ? "user" : "assistant",
			content: trimSeparator(section.slice(start, end)).replace(
				/^\n+/,
				"",
			),
			timestamp: Number.isFinite(stamp) ? stamp : Date.now(),
		};
		if (model) message.modelName = model;
		if (agent) message.agentName = agent;
		if (/\*\(error\)\*/.test(extras)) message.isError = true;
		return message;
	});
}

function buildSession(
	title: string,
	section: string,
	fallbackTitle: string,
): SessionRecord | null {
	const firstMessage = section.search(/^### \d+\. (👤 User|🤖 Assistant)/m);
	const header =
		firstMessage === -1 ? section : section.slice(0, firstMessage);
	const messages = parseMessages(
		firstMessage === -1 ? "" : section.slice(firstMessage),
	);
	if (messages.length === 0 && !header.includes("*Messages:*")) return null;
	const stamps = messages.map((message) => message.timestamp as number);
	const record: SessionRecord = {
		id: crypto.randomUUID(),
		title: title.trim() || fallbackTitle,
		createdAt: stamps.length ? Math.min(...stamps) : Date.now(),
		updatedAt: stamps.length ? Math.max(...stamps) : Date.now(),
		messages,
	};
	const tags = parseTags(header);
	if (tags) record.tags = tags;
	return record;
}

/**
 * Read Chat Lab's own Markdown chat export (single chat or "Exported Chat
 * Sessions"). Markdown carries no ids or tool-call structure, so every chat
 * gets a fresh id and tool blocks stay as plain text in the message.
 * Returns [] for Markdown that is not a chat export.
 */
export function parseMarkdownRecords(
	text: string,
	fallbackTitle: string,
): SessionRecord[] {
	const source = text.replace(/^﻿/, "").replace(/\r\n/g, "\n");
	const sessionHeadings = [...source.matchAll(SESSION_HEADING)];
	if (sessionHeadings.length > 0) {
		return sessionHeadings
			.map((heading, index) => {
				const start = (heading.index ?? 0) + heading[0].length;
				const end = sessionHeadings[index + 1]?.index ?? source.length;
				return buildSession(
					heading[1],
					trimSeparator(source.slice(start, end)),
					fallbackTitle,
				);
			})
			.filter((record): record is SessionRecord => record !== null);
	}
	const title = source.match(/^# (.+)$/m)?.[1] ?? "";
	const record = buildSession(title, source, fallbackTitle);
	return record ? [record] : [];
}
