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
const SESSION_HEADING = /^## Session (\d+): (.*)$/gm;
const ARCHIVE_TITLE = /^# Exported Chat Sessions[ \t]*$/m;
const TELEMETRY_APPENDIX_START = "\n## Debug telemetry\n\n```json\n";
const TELEMETRY_APPENDIX = /^\n## Debug telemetry\n\n```json\n[\s\S]*\n```\s*$/;

/**
 * Match offsets of `pattern` that are not inside a fenced code block, so a
 * heading quoted in a message (or in a tool result) is not mistaken for
 * the exporter's own structure.
 */
function matchesOutsideFences(
	text: string,
	pattern: RegExp,
): RegExpMatchArray[] {
	const fenced: Array<[number, number]> = [];
	let open: { marker: string; start: number } | null = null;
	let offset = 0;
	for (const line of text.split("\n")) {
		const fence = line.match(/^ {0,3}(`{3,}|~{3,})/);
		if (fence) {
			const marker = fence[1];
			if (!open) open = { marker, start: offset };
			else if (
				marker[0] === open.marker[0] &&
				marker.length >= open.marker.length
			) {
				fenced.push([open.start, offset + line.length]);
				open = null;
			}
		}
		offset += line.length + 1;
	}
	if (open) fenced.push([open.start, text.length]);
	return [...text.matchAll(pattern)].filter((match) => {
		const at = match.index ?? 0;
		return !fenced.some(([from, to]) => at >= from && at <= to);
	});
}

/** Remove the "## Debug telemetry" block the exporter appends to the file. */
function stripTelemetryAppendix(text: string): string {
	const at = text.lastIndexOf(TELEMETRY_APPENDIX_START);
	if (at === -1) return text;
	return TELEMETRY_APPENDIX.test(text.slice(at))
		? text.slice(0, at).replace(/\s+$/, "") + "\n"
		: text;
}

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
	const headings = matchesOutsideFences(section, MESSAGE_HEADING);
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

/** Session headings outside code fences, numbered 1, 2, 3… as exported. */
function sequentialSessionHeadings(source: string): RegExpMatchArray[] {
	const found: RegExpMatchArray[] = [];
	for (const heading of matchesOutsideFences(source, SESSION_HEADING)) {
		if (Number(heading[1]) === found.length + 1) found.push(heading);
	}
	return found;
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
	const { single, sessions: metas, body } = parseFrontmatter(normalized);
	const source = stripTelemetryAppendix(body);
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

	// Only a multi-chat archive has session headings. A single chat can quote
	// any heading in its messages, so it is never split.
	const isArchive = metas.length > 0 || ARCHIVE_TITLE.test(source);
	const sessionHeadings = isArchive ? sequentialSessionHeadings(source) : [];
	if (sessionHeadings.length > 0) {
		sessionHeadings.forEach((heading, index) => {
			const start = (heading.index ?? 0) + heading[0].length;
			const end = sessionHeadings[index + 1]?.index ?? source.length;
			const meta = metas[index] ?? {};
			add(
				buildSession(
					heading[2],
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
