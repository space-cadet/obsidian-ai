import type { ContentPart } from "../types";
import type { ToolCall, ToolResult } from "./types";

export interface ChatTurnOutputSnapshot {
	text: string;
	toolCalls: Array<{ call: ToolCall; result?: ToolResult }>;
	contentParts: ContentPart[];
}

/** Collect the model output for one turn without knowing about the UI. */
export class ChatTurnOutput {
	private text = "";
	private textCheckpoint = 0;
	private toolCalls: Array<{ call: ToolCall; result?: ToolResult }> = [];
	private contentParts: ContentPart[] = [];

	constructor(private readonly cleanText: (text: string) => string) {}

	setText(text: string): void {
		this.text = text;
	}

	recordToolCall(call: ToolCall): ContentPart[] {
		const existingCallIdx = this.toolCalls.findIndex(
			(entry) => entry.call.toolCallId === call.toolCallId,
		);
		if (existingCallIdx >= 0) {
			this.toolCalls[existingCallIdx] = {
				...this.toolCalls[existingCallIdx],
				call,
			};
			const existingPartIdx = this.contentParts.findIndex(
				(part) =>
					part.type === "tool_call" &&
					part.call.toolCallId === call.toolCallId,
			);
			if (existingPartIdx >= 0) {
				const part = this.contentParts[existingPartIdx];
				if (part.type === "tool_call") {
					this.contentParts[existingPartIdx] = { ...part, call };
				}
			}
			return [...this.contentParts];
		}

		const pendingText = this.cleanText(
			this.text.slice(this.textCheckpoint),
		);
		if (pendingText) {
			this.contentParts.push({ type: "text", content: pendingText });
		}
		this.toolCalls.push({ call });
		this.contentParts.push({ type: "tool_call", call });
		this.textCheckpoint = this.text.length;
		return [...this.contentParts];
	}

	recordToolResult(call: ToolCall, result: ToolResult): ContentPart[] {
		const callIndex = this.toolCalls.findIndex(
			(entry) => entry.call.toolCallId === call.toolCallId,
		);
		if (callIndex >= 0) {
			this.toolCalls[callIndex] = {
				...this.toolCalls[callIndex],
				result,
			};
		}

		const partIndex = this.contentParts.findIndex(
			(part) =>
				part.type === "tool_call" &&
				part.call.toolCallId === call.toolCallId,
		);
		if (partIndex >= 0) {
			const part = this.contentParts[partIndex];
			if (part.type === "tool_call") {
				this.contentParts[partIndex] = { ...part, result };
			}
		}
		return [...this.contentParts];
	}

	completeUnresolvedToolCalls(
		resultForCall: (call: ToolCall) => ToolResult,
	): ContentPart[] {
		for (const { call, result } of [...this.toolCalls]) {
			if (result === undefined) {
				this.recordToolResult(call, resultForCall(call));
			}
		}
		return [...this.contentParts];
	}

	appendTextPart(content: string): void {
		if (content) {
			this.contentParts.push({ type: "text", content });
		}
	}

	finishToolText(): void {
		this.appendTextPart(this.pendingText());
	}

	pendingText(): string {
		return this.cleanText(this.text.slice(this.textCheckpoint));
	}

	snapshot(): ChatTurnOutputSnapshot {
		const stripProvisional = (call: ToolCall): ToolCall => {
			if (!call.isProvisional && call.partialArgsText === undefined) {
				return call;
			}
			const {
				isProvisional: _isProvisional,
				partialArgsText: _partialArgsText,
				...clean
			} = call;
			return clean;
		};
		return {
			text: this.text,
			toolCalls: this.toolCalls.map((entry) => ({
				...entry,
				call: stripProvisional(entry.call),
			})),
			contentParts: this.contentParts.map((part) =>
				part.type === "tool_call"
					? { ...part, call: stripProvisional(part.call) }
					: part,
			),
		};
	}
}
