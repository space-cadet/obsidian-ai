import { parseFrontmatter, type ChatFrontmatter } from "./frontmatter";

type SessionRecord = Record<string, unknown>;

export interface MarkdownSkipped {
	id?: string;
	title: string;
	expectedMessages?: number;
}

export interface MarkdownParseResult {
	records: SessionRecord[];
	/** Chats the exporter flagged as missing their messages. */
	skipped: MarkdownSkipped[];
}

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
	meta: ChatFrontmatter = {},
): SessionRecord | null {
	const firstMessage = section.search(/^### \d+\. (👤 User|🤖 Assistant)/m);
	const header =
		firstMessage === -1 ? section : section.slice(0, firstMessage);
	const messages = parseMessages(
		firstMessage === -1 ? "" : section.slice(firstMessage),
	);
	if (
		messages.length === 0 &&
		!header.includes("*Messages:*") &&
		!meta.messagesUnavailable
	)
		return null;
	const stamps = messages.map((message) => message.timestamp as number);
	const created =
		meta.created ?? (stamps.length ? Math.min(...stamps) : Date.now());
	const record: SessionRecord = {
		// Without a stored id the importer assigns a fresh one.
		...(meta.id ? { id: meta.id } : { id: crypto.randomUUID() }),
		title: title.trim() || meta.title || fallbackTitle,
		createdAt: created,
		updatedAt:
			meta.updated ?? (stamps.length ? Math.max(...stamps) : created),
		messages,
	};
	const tags = meta.tags ?? parseTags(header);
	if (tags?.length) record.tags = tags;
	if (meta.messageCount !== undefined)
		record.messageCount = meta.messageCount;
	return record;
}

/**
 * Read Chat Lab's own Markdown chat export (single chat or "Exported Chat
 * Sessions"). Exports written with frontmatter keep their chat ids, dates and
 * tags; older ones get fresh ids and dates taken from their messages. Tool
 * blocks stay as plain text in the message. Returns no records for Markdown
 * that is not a chat export.
 */
export function parseMarkdownRecords(
	text: string,
	fallbackTitle: string,
): MarkdownParseResult {
	const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
	const {
		single,
		sessions: metas,
		body: source,
	} = parseFrontmatter(normalized);
	const result: MarkdownParseResult = { records: [], skipped: [] };
	const add = (record: SessionRecord | null, meta: ChatFrontmatter) => {
		if (!record) return;
		if (meta.messagesUnavailable)
			result.skipped.push({
				id: meta.id,
				title: String(record.title),
				expectedMessages: meta.messageCount,
			});
		else result.records.push(record);
	};

	const sessionHeadings = [...source.matchAll(SESSION_HEADING)];
	if (sessionHeadings.length > 0) {
		sessionHeadings.forEach((heading, index) => {
			const start = (heading.index ?? 0) + heading[0].length;
			const end = sessionHeadings[index + 1]?.index ?? source.length;
			const meta = metas[index] ?? {};
			add(
				buildSession(
					heading[1],
					trimSeparator(source.slice(start, end)),
					fallbackTitle,
					meta,
				),
				meta,
			);
		});
		return result;
	}
	const meta = single ?? {};
	const title = source.match(/^# (.+)$/m)?.[1] ?? "";
	add(buildSession(title, source, fallbackTitle, meta), meta);
	return result;
}
