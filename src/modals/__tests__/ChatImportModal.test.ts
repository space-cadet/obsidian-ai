import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { App, TFile } from "obsidian";
import { Modal } from "obsidian";
import { ChatImportModal } from "../ChatImportModal";
import { ImportDuplicatesModal } from "../ImportDuplicatesModal";
import { clearChatExportCache } from "../../chatArchive/scan";

type Opts = {
	cls?: string;
	text?: string;
	type?: string;
	attr?: Record<string, string>;
};

/** Minimal versions of the DOM helpers Obsidian adds to HTMLElement. */
function installObsidianDomHelpers() {
	const proto = HTMLElement.prototype as any;
	proto.createEl = function (tag: string, o: Opts = {}) {
		const el = document.createElement(tag) as HTMLElement;
		if (o.cls) el.className = o.cls;
		if (o.text) el.textContent = o.text;
		if (o.type) (el as HTMLInputElement).type = o.type;
		for (const [k, v] of Object.entries(o.attr ?? {}))
			el.setAttribute(k, v);
		this.appendChild(el);
		return el;
	};
	proto.createDiv = function (o: Opts = {}) {
		return this.createEl("div", o);
	};
	proto.createSpan = function (o: Opts = {}) {
		return this.createEl("span", o);
	};
	proto.empty = function () {
		this.replaceChildren();
	};
	proto.addClass = function (c: string) {
		this.classList.add(c);
	};
	proto.setText = function (t: string) {
		this.textContent = t;
	};
	Object.defineProperty(Modal.prototype, "contentEl", {
		configurable: true,
		get() {
			this._contentEl ??= document.createElement("div");
			return this._contentEl;
		},
	});
}

const chatJson = JSON.stringify({
	sessions: [
		{
			id: "s",
			title: "Chat",
			createdAt: 1,
			updatedAt: 1,
			contextItems: [],
			messages: [{ id: "m", role: "user", content: "hi", timestamp: 1 }],
		},
	],
});

function tfile(path: string, mtime: number): TFile {
	const name = path.split("/").pop()!;
	return {
		path,
		name,
		basename: name.replace(/\.json$/, ""),
		extension: "json",
		parent: { path: "Exports" },
		stat: { mtime, size: 1, ctime: 0 },
	} as unknown as TFile;
}

function openModal(files: TFile[], onSubmit = vi.fn()) {
	const app = {
		vault: {
			getFiles: () => files,
			cachedRead: vi.fn(async () => chatJson),
		},
	} as unknown as App;
	const modal = new ChatImportModal(app, onSubmit);
	modal.onOpen();
	return { modal, onSubmit, el: (modal as any).contentEl as HTMLElement };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 20));

describe("ChatImportModal", () => {
	beforeAll(installObsidianDomHelpers);
	afterEach(() => clearChatExportCache());

	it("opens at once, lists exports as they are found, and shows progress", async () => {
		const { el, modal } = openModal([
			tfile("Exports/a.json", 2),
			tfile("Exports/b.json", 1),
		]);
		// Nothing has been read yet, but the dialog is already usable.
		expect(el.querySelector(".chat-import-status")?.textContent).toContain(
			"Scanning",
		);
		await flush();
		expect(el.querySelectorAll(".chat-import-row")).toHaveLength(2);
		expect(el.querySelector(".chat-import-status")?.textContent).toBe(
			"2 chat exports found",
		);
		// Newest file first.
		expect(el.querySelector(".chat-import-row-name")?.textContent).toBe(
			"a.json",
		);
		modal.onClose();
	});

	it("imports several ticked files together", async () => {
		const { el, onSubmit, modal } = openModal([
			tfile("Exports/a.json", 2),
			tfile("Exports/b.json", 1),
		]);
		await flush();
		const importBtn = Array.from(el.querySelectorAll("button")).find((b) =>
			b.textContent?.startsWith("Import"),
		) as HTMLButtonElement;
		expect(importBtn.disabled).toBe(true);
		for (const box of Array.from(
			el.querySelectorAll<HTMLInputElement>(".chat-import-row input"),
		)) {
			box.checked = true;
			box.dispatchEvent(new Event("change"));
		}
		expect(importBtn.textContent).toBe("Import 2 files");
		importBtn.click();
		expect(onSubmit).toHaveBeenCalledOnce();
		expect(
			(onSubmit.mock.calls[0][0] as TFile[]).map((f) => f.name).sort(),
		).toEqual(["a.json", "b.json"]);
		modal.onClose();
	});

	it("Select all and the filter work, and say when files are hidden", async () => {
		const { el, modal } = openModal([
			tfile("Exports/alpha.json", 2),
			tfile("Exports/beta.json", 1),
		]);
		await flush();
		const selectAll = Array.from(el.querySelectorAll("button")).find(
			(b) => b.textContent === "Select all",
		) as HTMLButtonElement;
		selectAll.click();
		const search = el.querySelector<HTMLInputElement>(
			".chat-import-search",
		)!;
		search.value = "alpha";
		search.dispatchEvent(new Event("input"));
		expect(el.querySelectorAll(".chat-import-row")).toHaveLength(1);
		expect(el.querySelector(".chat-import-count")?.textContent).toBe(
			"2 selected (1 hidden by filter)",
		);
		modal.onClose();
	});

	it("says so when the vault has no chat exports", async () => {
		const { el, modal } = openModal([]);
		await flush();
		expect(el.querySelector(".chat-import-status")?.textContent).toContain(
			"No saved-chat",
		);
		modal.onClose();
	});
});

describe("ImportDuplicatesModal", () => {
	beforeAll(installObsidianDomHelpers);

	const dup = (id: string) => ({ id, title: `Chat ${id}` }) as never;
	function open(freshCount: number) {
		const modal = new ImportDuplicatesModal({} as App, {
			duplicates: [dup("1"), dup("2")],
			freshCount,
		});
		modal.onOpen();
		const el = (modal as any).contentEl as HTMLElement;
		const button = (label: RegExp) =>
			Array.from(el.querySelectorAll("button")).find((b) =>
				label.test(b.textContent ?? ""),
			) as HTMLButtonElement;
		return { modal, el, button };
	}

	it("lists the duplicates and resolves with the chosen action", async () => {
		const { modal, el, button } = open(3);
		expect(
			Array.from(el.querySelectorAll("li")).map((li) => li.textContent),
		).toEqual(["Chat 1", "Chat 2"]);
		expect(el.textContent).toContain("2 of 5 chats");
		button(/Skip duplicates \(import 3 new\)/).click();
		modal.onClose();
		await expect(modal.result).resolves.toBe("skip");
	});

	it("offers copies, and counts closing the dialog as cancel", async () => {
		const copies = open(0);
		expect(copies.button(/Skip duplicates/).disabled).toBe(true);
		copies.button(/as copies/).click();
		copies.modal.onClose();
		await expect(copies.modal.result).resolves.toBe("copies");

		const dismissed = open(1);
		dismissed.modal.onClose();
		await expect(dismissed.modal.result).resolves.toBe("cancel");
	});
});
