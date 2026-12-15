import { Modal } from "obsidian";
import type { App, TFile } from "obsidian";
import { describeImportFile, listImportableFiles } from "../chatArchive/scan";

/**
 * "Import chats…" picker. Lists the vault's JSON, JSONL and Markdown files
 * straight from Obsidian's file index; nothing is read until the user has
 * chosen files and pressed Import. Several files can be imported together.
 */
export class ChatImportModal extends Modal {
	private files: TFile[] = [];
	private selected = new Set<string>();
	private query = "";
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
		this.files = listImportableFiles(this.app);

		contentEl.createEl("h2", { text: "Import chats" });
		contentEl.createEl("p", {
			cls: "chat-import-intro",
			text: "Choose one or more chat exports (JSON, JSONL or Markdown) from this vault. Files are only read after you press Import, and existing chats are never overwritten.",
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
			// "All" means the files currently shown, so it follows the filter.
			const shown = this.visibleFiles();
			const everySelected =
				shown.length > 0 &&
				shown.every((file) => this.selected.has(file.path));
			for (const file of shown) {
				if (everySelected) this.selected.delete(file.path);
				else this.selected.add(file.path);
			}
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
			const chosen = this.files.filter((file) =>
				this.selected.has(file.path),
			);
			if (chosen.length === 0) return;
			this.close();
			this.onSubmit(chosen);
		});

		this.render();
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private visibleFiles(): TFile[] {
		return this.query
			? this.files.filter((file) =>
					file.path.toLowerCase().includes(this.query),
				)
			: this.files;
	}

	private render(): void {
		const visible = this.visibleFiles();

		this.listEl.empty();
		for (const file of visible) {
			const row = this.listEl.createEl("label", {
				cls: "chat-import-row",
			});
			const box = row.createEl("input", { type: "checkbox" });
			box.checked = this.selected.has(file.path);
			box.addEventListener("change", () => {
				if (box.checked) this.selected.add(file.path);
				else this.selected.delete(file.path);
				this.updateFooter();
			});
			const text = row.createDiv({ cls: "chat-import-row-text" });
			text.createDiv({ cls: "chat-import-row-name", text: file.name });
			text.createDiv({
				cls: "chat-import-row-meta",
				text: describeImportFile(file),
			});
		}

		const total = this.files.length;
		this.statusEl.setText(
			total === 0
				? "No JSON, JSONL or Markdown files found in the vault."
				: visible.length === 0
					? "No files match the filter."
					: `${total} file${total === 1 ? "" : "s"} available`,
		);
		this.updateFooter();
	}

	private updateFooter(): void {
		const chosen = this.files.filter((file) =>
			this.selected.has(file.path),
		);
		const hidden = this.query
			? chosen.filter(
					(file) => !file.path.toLowerCase().includes(this.query),
				).length
			: 0;
		this.countEl.setText(
			`${chosen.length} selected` +
				(hidden ? ` (${hidden} hidden by filter)` : ""),
		);
		this.importBtn.disabled = chosen.length === 0;
		this.importBtn.setText(
			chosen.length > 1 ? `Import ${chosen.length} files` : "Import",
		);
		const shown = this.visibleFiles();
		this.selectAllBtn.disabled = shown.length === 0;
		this.selectAllBtn.setText(
			shown.length > 0 &&
				shown.every((file) => this.selected.has(file.path))
				? "Clear all"
				: `Select all ${shown.length}`,
		);
	}
}
