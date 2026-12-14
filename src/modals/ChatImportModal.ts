import { Modal } from "obsidian";
import type { App, TFile } from "obsidian";
import {
	describeChatExportFile,
	scanChatExportFiles,
	type ChatExportFile,
} from "../chatArchive/scan";

/**
 * "Import chats…" picker. Opens immediately; chat exports found in the vault
 * appear as they are classified, so a big vault never blocks the dialog.
 * Several files can be ticked and imported together.
 */
export class ChatImportModal extends Modal {
	private entries = new Map<string, ChatExportFile>();
	private selected = new Set<string>();
	private query = "";
	private scanning = true;
	private checked = 0;
	private total = 0;
	private closed = false;
	private renderQueued = false;
	private statusEl!: HTMLElement;
	private listEl!: HTMLElement;
	private countEl!: HTMLElement;
	private selectAllBtn!: HTMLButtonElement;
	private importBtn!: HTMLButtonElement;

	constructor(
		app: App,
		private readonly onSubmit: (files: TFile[]) => void,
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl, modalEl } = this;
		modalEl.addClass("chat-import-modal");
		contentEl.empty();
		contentEl.createEl("h2", { text: "Import chats" });
		contentEl.createEl("p", {
			cls: "chat-import-intro",
			text: "Choose one or more saved-chat JSON or JSONL exports from this vault. Existing chats are never overwritten.",
		});

		const search = contentEl.createEl("input", {
			type: "search",
			cls: "chat-import-search",
			attr: {
				placeholder: "Filter files…",
				"aria-label": "Filter files",
			},
		});
		search.addEventListener("input", () => {
			this.query = search.value.trim().toLowerCase();
			this.render();
		});

		this.statusEl = contentEl.createDiv({
			cls: "chat-import-status",
			attr: { role: "status", "aria-live": "polite" },
		});
		this.listEl = contentEl.createDiv({ cls: "chat-import-list" });

		const footer = contentEl.createDiv({ cls: "chat-import-footer" });
		this.selectAllBtn = footer.createEl("button", { text: "Select all" });
		this.selectAllBtn.addEventListener("click", () => {
			const everySelected =
				this.entries.size > 0 &&
				[...this.entries.keys()].every((path) =>
					this.selected.has(path),
				);
			if (everySelected) this.selected.clear();
			else
				for (const path of this.entries.keys()) this.selected.add(path);
			this.render();
		});
		this.countEl = footer.createSpan({ cls: "chat-import-count" });
		const buttons = footer.createDiv({ cls: "chat-import-buttons" });
		buttons
			.createEl("button", { text: "Cancel" })
			.addEventListener("click", () => this.close());
		this.importBtn = buttons.createEl("button", {
			text: "Import",
			cls: "mod-cta",
		});
		this.importBtn.addEventListener("click", () => {
			const files = [...this.selected]
				.map((path) => this.entries.get(path)?.file)
				.filter((file): file is TFile => !!file);
			if (files.length === 0) return;
			this.close();
			this.onSubmit(files);
		});

		this.render();
		void scanChatExportFiles(this.app, {
			isCancelled: () => this.closed,
			onFound: (entry) => {
				this.entries.set(entry.file.path, entry);
				this.queueRender();
			},
			onProgress: (checked, total) => {
				this.checked = checked;
				this.total = total;
				this.queueRender();
			},
		}).then(() => {
			this.scanning = false;
			this.render();
		});
	}

	onClose(): void {
		this.closed = true;
		this.contentEl.empty();
	}

	private queueRender(): void {
		if (this.renderQueued || this.closed) return;
		this.renderQueued = true;
		window.requestAnimationFrame(() => {
			this.renderQueued = false;
			this.render();
		});
	}

	private render(): void {
		if (this.closed || !this.listEl) return;
		const visible = [...this.entries.values()]
			.filter((entry) =>
				this.query
					? entry.file.path.toLowerCase().includes(this.query)
					: true,
			)
			.sort((a, b) => b.file.stat.mtime - a.file.stat.mtime);

		this.listEl.empty();
		for (const entry of visible) {
			const row = this.listEl.createEl("label", {
				cls: "chat-import-row",
			});
			const box = row.createEl("input", { type: "checkbox" });
			box.checked = this.selected.has(entry.file.path);
			box.addEventListener("change", () => {
				if (box.checked) this.selected.add(entry.file.path);
				else this.selected.delete(entry.file.path);
				this.updateFooter();
			});
			const text = row.createDiv({ cls: "chat-import-row-text" });
			text.createDiv({
				cls: "chat-import-row-name",
				text: entry.file.name,
			});
			const folder = entry.file.parent?.path;
			text.createDiv({
				cls: "chat-import-row-meta",
				text:
					(folder && folder !== "/" ? folder + " · " : "") +
					describeChatExportFile(entry),
			});
		}

		if (this.scanning) {
			this.statusEl.setText(
				this.total > 0
					? `Scanning vault… ${this.checked} of ${this.total} JSON files checked, ${this.entries.size} chat export${this.entries.size === 1 ? "" : "s"} found`
					: "Scanning vault…",
			);
		} else if (this.entries.size === 0) {
			this.statusEl.setText(
				"No saved-chat JSON or JSONL exports found in the vault.",
			);
		} else if (visible.length === 0) {
			this.statusEl.setText("No files match the filter.");
		} else {
			this.statusEl.setText(
				`${this.entries.size} chat export${this.entries.size === 1 ? "" : "s"} found`,
			);
		}
		this.updateFooter();
	}

	private updateFooter(): void {
		const all = this.entries.size;
		const chosen = [...this.selected].filter((path) =>
			this.entries.has(path),
		);
		const hidden = this.query
			? chosen.filter((path) => !path.toLowerCase().includes(this.query))
					.length
			: 0;
		this.countEl.setText(
			`${chosen.length} selected` +
				(hidden ? ` (${hidden} hidden by filter)` : ""),
		);
		this.importBtn.disabled = chosen.length === 0;
		this.importBtn.setText(
			chosen.length > 1 ? `Import ${chosen.length} files` : "Import",
		);
		this.selectAllBtn.disabled = all === 0;
		this.selectAllBtn.setText(
			all > 0 && chosen.length === all ? "Clear all" : "Select all",
		);
	}
}
