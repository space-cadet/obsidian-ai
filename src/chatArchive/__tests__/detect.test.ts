import { describe, expect, it } from "vitest";
import { isChatExportCandidate } from "../detect";

describe("isChatExportCandidate", () => {
	it("accepts json, jsonl and md by name alone", () => {
		for (const extension of ["json", "jsonl", "md", "JSON", "MD"])
			expect(
				isChatExportCandidate({ extension, basename: "chats" }),
			).toBe(true);
	});

	it("rejects other file types and settings exports", () => {
		expect(isChatExportCandidate({ extension: "png", basename: "a" })).toBe(
			false,
		);
		expect(isChatExportCandidate({ extension: "txt", basename: "a" })).toBe(
			false,
		);
		expect(
			isChatExportCandidate({
				extension: "json",
				basename: "chat-lab-settings-2026",
			}),
		).toBe(false);
	});
});
