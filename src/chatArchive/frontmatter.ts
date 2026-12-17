import type { ChatSession } from "../types";
import { MESSAGES_UNAVAILABLE_FIELD } from "./resolve";

/** Bumped when the frontmatter layout changes incompatibly. */
export const MARKDOWN_EXPORT_VERSION = 1;

/** Chat metadata carried in Markdown frontmatter (used on import). */
export interface ChatFrontmatter {
	id?: string;
	title?: string;
	created?: number;
	updated?: number;
	messageCount?: number;
	tags?: string[];
	messagesUnavailable?: boolean;
}

/**
 * Frontmatter values are written as JSON, which is valid YAML, so Obsidian
 * shows them as Properties and the importer needs no YAML library.
 */
const yaml = (value: unknown) => JSON.stringify(value);

function sessionMeta(session: ChatSession): Record<string, unknown> {
	const unavailable = Boolean(
		(session as unknown as Record<string, unknown>)[
			MESSAGES_UNAVAILABLE_FIELD
		],
	);
	const meta: Record<string, unknown> = {
		id: session.id,
		title: session.title || undefined,
		created: new Date(session.createdAt).toISOString(),
		updated: new Date(session.updatedAt).toISOString(),
		messageCount: unavailable
			? (session.messageCount ?? 0)
			: session.messages.length > 0
				? session.messages.length
				: (session.messageCount ?? 0),
	};
	if (session.tags?.length) meta.tags = session.tags;
	if (unavailable) meta.messagesUnavailable = true;
	return meta;
}

/** YAML frontmatter block for a Markdown export. */
export function buildFrontmatter(
	sessions: ChatSession[],
	single: boolean,
	exportedAt = new Date(),
): string {
	const lines = ["---", `chatlab: ${MARKDOWN_EXPORT_VERSION}`];
	if (single && sessions.length === 1) {
		for (const [key, value] of Object.entries(sessionMeta(sessions[0])))
			if (value !== undefined) lines.push(`${key}: ${yaml(value)}`);
	} else {
		lines.push(`exportedAt: ${yaml(exportedAt.toISOString())}`);
		lines.push("sessions:");
		for (const session of sessions)
			lines.push(`  - ${yaml(sessionMeta(session))}`);
	}
	lines.push("---", "");
	return lines.join("\n") + "\n";
}

function toChatFrontmatter(value: unknown): ChatFrontmatter {
	if (!value || typeof value !== "object") return {};
	const raw = value as Record<string, unknown>;
	const time = (v: unknown) => {
		const parsed = typeof v === "string" ? Date.parse(v) : NaN;
		return Number.isFinite(parsed) ? parsed : undefined;
	};
	const meta: ChatFrontmatter = {};
	if (typeof raw.id === "string") meta.id = raw.id;
	if (typeof raw.title === "string") meta.title = raw.title;
	meta.created = time(raw.created);
	meta.updated = time(raw.updated);
	if (typeof raw.messageCount === "number")
		meta.messageCount = raw.messageCount;
	if (Array.isArray(raw.tags))
		meta.tags = raw.tags.filter((t): t is string => typeof t === "string");
	if (raw.messagesUnavailable === true) meta.messagesUnavailable = true;
	return meta;
}

export interface ParsedFrontmatter {
	/** Metadata of a single-chat export (top-level keys). */
	single?: ChatFrontmatter;
	/** Per-chat metadata of a multi-chat export, in file order. */
	sessions: ChatFrontmatter[];
	/** The text after the frontmatter block. */
	body: string;
}

/**
 * Read the frontmatter written by buildFrontmatter. Files without it (older
 * exports, other Markdown) return no metadata and the whole text as body.
 */
export function parseFrontmatter(text: string): ParsedFrontmatter {
	const match = text.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
	if (!match) return { sessions: [], body: text };
	const body = text.slice(match[0].length);
	const lines = match[1].split("\n");
	const top: Record<string, unknown> = {};
	const sessions: ChatFrontmatter[] = [];
	let inSessions = false;
	for (const line of lines) {
		if (inSessions) {
			const item = line.match(/^\s+-\s+(.*)$/);
			if (item) {
				try {
					sessions.push(toChatFrontmatter(JSON.parse(item[1])));
				} catch {
					sessions.push({});
				}
				continue;
			}
			inSessions = false;
		}
		const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
		if (!pair) continue;
		if (pair[1] === "sessions" && pair[2] === "") {
			inSessions = true;
			continue;
		}
		try {
			top[pair[1]] = JSON.parse(pair[2]);
		} catch {
			top[pair[1]] = pair[2];
		}
	}
	if (top.chatlab === undefined) return { sessions: [], body: text };
	return {
		single: sessions.length === 0 ? toChatFrontmatter(top) : undefined,
		sessions,
		body,
	};
}
