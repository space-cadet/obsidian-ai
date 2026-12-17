import { Modal } from "obsidian";
import type { App } from "obsidian";
import type { DuplicateChoice, DuplicateInfo } from "../chatArchive/importPlan";

/**
 * Asks what to do when imported chats already exist in this vault (or were
 * deleted from it). Closing the dialog any other way counts as Cancel.
 */
export class ImportDuplicatesModal extends Modal {
	private choice: DuplicateChoice = "cancel";
	private resolveChoice!: (choice: DuplicateChoice) => void;
	readonly result = new Promise<DuplicateChoice>((resolve) => {
		this.resolveChoice = resolve;
	});

	constructor(
		app: App,
		private readonly info: DuplicateInfo,
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl, modalEl } = this;
		const { duplicates, freshCount } = this.info;
		modalEl.addClass("chat-import-duplicates-modal");
		contentEl.empty();
		contentEl.createEl("h2", { text: "Some chats are already here" });
		contentEl.createEl("p", {
			text:
				`${duplicates.length} of ${duplicates.length + freshCount} chats in this import already exist in this vault, were deleted from it, or appear in more than one selected file.` +
				(freshCount > 0
					? ` ${freshCount} ${freshCount === 1 ? "is" : "are"} new.`
					: ""),
		});
		const list = contentEl.createEl("ul", {
			cls: "chat-import-duplicate-list",
		});
		for (const session of duplicates)
			list.createEl("li", { text: session.title || session.id });
		contentEl.createEl("p", {
			cls: "chat-import-hint",
			text: "Skip leaves the existing chats untouched. Copies adds each duplicate as a separate new chat.",
		});

		const buttons = contentEl.createDiv({ cls: "modal-button-container" });
		const choose = (choice: DuplicateChoice) => {
			this.choice = choice;
			this.close();
		};
		buttons
			.createEl("button", { text: "Cancel import" })
			.addEventListener("click", () => choose("cancel"));
		const skip = buttons.createEl("button", {
			text:
				freshCount > 0
					? `Skip duplicates (import ${freshCount} new)`
					: "Skip duplicates",
			cls: freshCount > 0 ? "mod-cta" : "",
		});
		skip.disabled = freshCount === 0;
		skip.addEventListener("click", () => choose("skip"));
		const copies = buttons.createEl("button", {
			text: "Import as copies",
			cls: freshCount > 0 ? "" : "mod-cta",
		});
		copies.addEventListener("click", () => choose("copies"));
	}

	onClose(): void {
		this.contentEl.empty();
		this.resolveChoice(this.choice);
	}
}

export function promptDuplicates(
	app: App,
	info: DuplicateInfo,
): Promise<DuplicateChoice> {
	const modal = new ImportDuplicatesModal(app, info);
	modal.open();
	return modal.result;
}
