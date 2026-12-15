import { describe, expect, it, vi } from "vitest";
import { normalizeExportFolder, saveToVault } from "../saveToVault";

function vault(existing: Set<string> = new Set()) {
	const created: string[] = [];
	return {
		created,
		folders: [] as string[],
		create: vi.fn(async (path: string) => {
			if (existing.has(path)) throw new Error("File already exists.");
			existing.add(path);
			created.push(path);
		}),
		createFolder: vi.fn(async (path: string) => {
			existing.add(path);
		}),
		getAbstractFileByPath: (path: string) =>
			existing.has(path) ? {} : null,
	};
}

describe("saveToVault", () => {
	it("writes to the vault root when no folder is set", async () => {
		const v = vault();
		expect(await saveToVault(v, "", "a.json", "{}")).toBe("a.json");
		expect(v.createFolder).not.toHaveBeenCalled();
	});

	it("creates the export folder and writes inside it", async () => {
		const v = vault();
		const path = await saveToVault(v, "/Exports/Chats/", "a.md", "x");
		expect(path).toBe("Exports/Chats/a.md");
		expect(v.createFolder).toHaveBeenCalledWith("Exports/Chats");
	});

	it("retries with a timestamp only when the file already exists", async () => {
		const v = vault(new Set(["a.json"]));
		const path = await saveToVault(
			v,
			"",
			"a.json",
			"{}",
			() => new Date(2026, 11, 14, 9, 5, 7),
		);
		expect(path).toBe("a_2026-12-14_090507.json");
	});

	it("keeps finding a free name when the timestamped name is also taken", async () => {
		const v = vault(
			new Set([
				"a.json",
				"a_2026-12-14_090507.json",
				"a_2026-12-14_090507_2.json",
			]),
		);
		const path = await saveToVault(
			v,
			"",
			"a.json",
			"{}",
			() => new Date(2026, 11, 14, 9, 5, 7),
		);
		expect(path).toBe("a_2026-12-14_090507_3.json");
	});

	it("does not mask other errors by retrying", async () => {
		const v = vault();
		v.create.mockRejectedValueOnce(new Error("Permission denied"));
		await expect(saveToVault(v, "", "a.json", "{}")).rejects.toThrow(
			"Permission denied",
		);
		expect(v.create).toHaveBeenCalledTimes(1);
	});

	it("normalizes the folder setting", () => {
		expect(normalizeExportFolder("  ")).toBe("");
		expect(normalizeExportFolder("/a/b/")).toBe("a/b");
		expect(normalizeExportFolder(undefined)).toBe("");
	});
});
