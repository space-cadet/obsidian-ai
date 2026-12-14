import { describe, expect, it } from "vitest";
import type { ChatSession } from "../../types";
import { planImport, type ParsedImportFile } from "../importPlan";

const chat = (id: string): ChatSession => ({
	id,
	title: id,
	createdAt: 1,
	updatedAt: 1,
	contextItems: [],
	messages: [],
});
const file = (name: string, ...ids: string[]): ParsedImportFile => ({
	name,
	sessions: ids.map(chat),
	skipped: [],
});

describe("planImport", () => {
	it("treats everything as new when nothing exists", () => {
		const plan = planImport([file("a", "1", "2")], new Set());
		expect(plan.fresh.map((s) => s.id)).toEqual(["1", "2"]);
		expect(plan.duplicates).toEqual([]);
	});

	it("flags chats already in the vault or deleted from it", () => {
		const plan = planImport(
			[file("a", "1", "2", "3")],
			new Set(["2", "3"]),
		);
		expect(plan.fresh.map((s) => s.id)).toEqual(["1"]);
		expect(plan.duplicates.map((s) => s.id)).toEqual(["2", "3"]);
	});

	it("flags a chat repeated across selected files, keeping the first", () => {
		const plan = planImport(
			[file("a", "1", "2"), file("b", "2", "3")],
			new Set(),
		);
		expect(plan.fresh.map((s) => s.id)).toEqual(["1", "2", "3"]);
		expect(plan.duplicates.map((s) => s.id)).toEqual(["2"]);
	});
});
