import { beforeAll, describe, expect, it, vi } from "vitest";
import type { App, TFile } from "obsidian";
import { Modal } from "obsidian";
import { ChatImportModal } from "../ChatImportModal";
import { ImportDuplicatesModal } from "../ImportDuplicatesModal";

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

function tfile(path: string, mtime: number): TFile {
	const name = path.split("/").pop()!;
	const dot = name.lastIndexOf(".");
	return {
		path,
		name,
		basename: name.slice(0, dot),
		extension: name.slice(dot + 1),
		parent: { path: "Exports" },
		stat: { mtime, size: 1, ctime: 0 },
	} as unknown as TFile;
}

function openModal(files: TFile[], onSubmit = vi.fn()) {
	const read = vi.fn();
	const cachedRead = vi.fn();
	const app = {
		vault: { getFiles: () => files, read, cachedRead },
	} as unknown as App;
	const modal = new ChatImportModal(app, onSubmit);
	modal.onOpen();
	return {
		modal,
		onSubmit,
		read,
		cachedRead,
		el: (modal as any).contentEl as HTMLElement,
	};
}

describe("ChatImportModal", () => {
	beforeAll(installObsidianDomHelpers);

	it("lists json, jsonl and md files immediately and reads none of them", () => {
		const { el, modal, read, cachedRead } = openModal([
			tfile("Exports/a.json", 3),
			tfile("Exports/b.md", 2),
			tfile("c.jsonl", 1),
			tfile("image.png", 9),
		]);
		expect(
			Array.from(el.querySelectorAll(".chat-import-row-name")).map(
				(n) => n.textContent,
			),
		).toEqual(["a.json", "b.md", "c.jsonl"]);
		expect(el.querySelector(".chat-import-status")?.textContent).toBe(
			"3 files available",
		);
		expect(
			Array.from(el.querySelectorAll(".chat-import-row-meta")).map(
				(n) => n.textContent,
			),
		).toEqual(["Exports · JSON", "Exports · Markdown", "Exports · JSONL"]);
		expect(read).not.toHaveBeenCalled();
		expect(cachedRead).not.toHaveBeenCalled();
		modal.onClose();
	});

	it("imports several ticked files together, still without reading them itself", () => {
		const { el, onSubmit, modal, read } = openModal([
			tfile("Exports/a.json", 2),
			tfile("Exports/b.md", 1),
		]);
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
		).toEqual(["a.json", "b.md"]);
		expect(read).not.toHaveBeenCalled();
		modal.onClose();
	});

	it("Select all and the filter work, and say when files are hidden", () => {
		const { el, modal } = openModal([
			tfile("Exports/alpha.json", 2),
			tfile("Exports/beta.json", 1),
		]);
		const selectAll = Array.from(el.querySelectorAll("button")).find(
			(b) => b.textContent === "Select all 2",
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

	it("Select all follows the filter and clears only the files shown", () => {
		const { el, modal } = openModal([
			tfile("Exports/alpha.json", 3),
			tfile("Exports/alphabet.md", 2),
			tfile("Notes/beta.md", 1),
		]);
		const button = () =>
			Array.from(el.querySelectorAll("button")).find((b) =>
				/^(Select all|Clear all)/.test(b.textContent ?? ""),
			) as HTMLButtonElement;
		const search = el.querySelector<HTMLInputElement>(
			".chat-import-search",
		)!;
		search.value = "alpha";
		search.dispatchEvent(new Event("input"));
		expect(button().textContent).toBe("Select all 2");
		button().click();
		expect(el.querySelector(".chat-import-count")?.textContent).toBe(
			"2 selected",
		);
		expect(button().textContent).toBe("Clear all");

		search.value = "";
		search.dispatchEvent(new Event("input"));
		expect(button().textContent).toBe("Select all 3");
		button().click();
		expect(el.querySelector(".chat-import-count")?.textContent).toBe(
			"3 selected",
		);
		button().click();
		expect(el.querySelector(".chat-import-count")?.textContent).toBe(
			"0 selected",
		);
		modal.onClose();
	});

	it("says so when the vault has no importable files", () => {
		const { el, modal } = openModal([]);
		expect(el.querySelector(".chat-import-status")?.textContent).toContain(
			"No JSON, JSONL or Markdown files",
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
