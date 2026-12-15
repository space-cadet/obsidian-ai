import type React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SessionPickerModal from "../presentational/SessionPickerModal";
import type { ChatSession } from "../../types";

const savedSession: ChatSession = {
	id: "saved",
	title: "Saved chat",
	createdAt: 1,
	updatedAt: 1,
	contextItems: [],
	messages: [{ id: "message", role: "user", content: "Hello", timestamp: 1 }],
};

const draftSession: ChatSession = {
	id: "draft",
	title: "Draft chat",
	createdAt: 2,
	updatedAt: 2,
	contextItems: [],
	messages: [],
};

const unhydratedSession: ChatSession = {
	id: "synced",
	title: "Synced chat",
	createdAt: 3,
	updatedAt: 3,
	contextItems: [],
	messages: [],
	messageCount: 3,
	hydrated: false,
};

describe("SessionPickerModal", () => {
	it("shows saved conversations but not empty draft tabs", () => {
		render(
			<SessionPickerModal
				sessions={[draftSession, savedSession]}
				activeSessionId="draft"
				onLoad={vi.fn()}
				onDelete={vi.fn()}
				onRename={vi.fn()}
				onClose={vi.fn()}
			/>,
		);

		expect(screen.getByText("Saved chat")).toBeTruthy();
		expect(screen.queryByText("Draft chat")).toBeNull();
	});

	it("reports and renders every available session tag", () => {
		const currentSession: ChatSession = {
			...savedSession,
			tags: ["current"],
		};
		const otherSession: ChatSession = {
			...savedSession,
			id: "other",
			title: "Other chat",
			createdAt: 0,
			updatedAt: 0,
			tags: ["alpha", "beta", "gamma", "delta", "epsilon"],
		};
		const updateTags = vi.fn();
		render(
			<SessionPickerModal
				sessions={[currentSession, otherSession]}
				activeSessionId={null}
				onLoad={vi.fn()}
				onDelete={vi.fn()}
				onRename={vi.fn()}
				onUpdateTags={updateTags}
				onClose={vi.fn()}
			/>,
		);

		const otherTagList = screen.getByRole("list", {
			name: "Tags for Other chat",
		});
		for (const tag of ["alpha", "beta", "gamma", "delta"]) {
			expect(within(otherTagList).getByText(tag)).toBeTruthy();
		}
		expect(within(otherTagList).queryByText("epsilon")).toBeNull();
		expect(within(otherTagList).getByText("+1")).toBeTruthy();
		fireEvent.click(
			screen.getByRole("button", { name: "Manage tags for Saved chat" }),
		);
		const tagDialog = screen.getByRole("dialog", { name: "Manage tags" });
		const tagInput = within(tagDialog).getByRole("combobox", {
			name: "Add or search tags",
		});
		fireEvent.focus(tagInput);

		expect(screen.getByLabelText("5 available tags").textContent).toBe("5");
		expect(within(tagDialog).getAllByRole("combobox")).toHaveLength(1);
		expect(
			within(
				screen.getByRole("listbox", { name: "Available tags" }),
			).getAllByRole("option"),
		).toHaveLength(5);

		fireEvent.change(tagInput, { target: { value: "eps" } });
		expect(screen.getByLabelText("1 available tag").textContent).toBe("1");
		const tagOptions = within(
			screen.getByRole("listbox", { name: "Available tags" }),
		);
		expect(
			tagOptions.getByRole("option", { name: /epsilon/i }),
		).toBeTruthy();
		expect(tagOptions.queryByRole("option", { name: /beta/i })).toBeNull();

		fireEvent.change(tagInput, { target: { value: "new topic" } });
		fireEvent.keyDown(tagInput, { key: "Enter" });
		expect(updateTags).toHaveBeenCalledWith("saved", [
			"current",
			"new topic",
		]);
	});

	it("shows indexed count for unhydrated sessions instead of 'No messages'", () => {
		render(
			<SessionPickerModal
				sessions={[unhydratedSession]}
				activeSessionId={null}
				onLoad={vi.fn()}
				onDelete={vi.fn()}
				onRename={vi.fn()}
				onClose={vi.fn()}
			/>,
		);

		expect(screen.getByText("3 messages — open to view")).toBeTruthy();
		expect(screen.queryByText("No messages")).toBeNull();
	});
});

function chooseFormat(triggerLabel: string, itemLabel: string) {
	const trigger = screen.getByRole("button", { name: triggerLabel });
	expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
	fireEvent.click(trigger);
	const item = screen
		.getAllByRole("menuitem")
		.find(
			(element) =>
				element.querySelector(".chat-format-menu-item-label")
					?.textContent === itemLabel,
		);
	expect(item).toBeTruthy();
	fireEvent.click(item as HTMLElement);
}

describe("SessionPickerModal select mode", () => {
	const second: ChatSession = {
		...savedSession,
		id: "second",
		title: "Second chat",
		updatedAt: 5,
	};

	function renderPicker(
		props: Partial<React.ComponentProps<typeof SessionPickerModal>> = {},
	) {
		return render(
			<SessionPickerModal
				sessions={[savedSession, second]}
				activeSessionId={null}
				onLoad={vi.fn()}
				onDelete={vi.fn()}
				onRename={vi.fn()}
				onClose={vi.fn()}
				onCopy={vi.fn()}
				onExport={vi.fn()}
				onImport={vi.fn()}
				{...props}
			/>,
		);
	}

	it("offers Import and routes it to the shared flow", () => {
		const onImport = vi.fn();
		renderPicker({ onImport });
		fireEvent.click(screen.getByRole("button", { name: "Import chats" }));
		expect(onImport).toHaveBeenCalledOnce();
	});

	it("bulk exports the selected chats with the chosen format", () => {
		const onExport = vi.fn();
		renderPicker({ onExport });
		fireEvent.click(screen.getByRole("button", { name: "Select chats" }));
		fireEvent.click(screen.getByLabelText("Select Saved chat"));
		expect(screen.getByText(/1 selected/)).toBeTruthy();
		chooseFormat("Export selected chats", "Export as JSONL");
		expect(onExport).toHaveBeenCalledWith(
			[savedSession],
			"jsonl",
			"multiple",
		);
	});

	it("marks the scope as all when every chat is selected", () => {
		const onCopy = vi.fn();
		const onExport = vi.fn();
		renderPicker({ onCopy, onExport });
		fireEvent.click(screen.getByRole("button", { name: "Select chats" }));
		fireEvent.click(screen.getByRole("button", { name: /Select all 2/ }));
		chooseFormat("Export selected chats", "Export as Markdown");
		expect(onExport.mock.calls[0][0]).toHaveLength(2);
		expect(onExport.mock.calls[0][2]).toBe("all");
		chooseFormat("Copy selected chats", "Copy as JSON");
		expect(onCopy.mock.calls[0][0]).toHaveLength(2);
	});

	it("opens already in select mode when asked and leaves it with Done", () => {
		renderPicker({ initialSelectMode: true });
		expect(screen.getByLabelText("Select Saved chat")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Done selecting" }));
		expect(screen.queryByLabelText("Select Saved chat")).toBeNull();
	});

	it("keeps per-row export working for a single chat", () => {
		const onExport = vi.fn();
		renderPicker({ onExport });
		chooseFormat("Export Saved chat", "Export as Markdown");
		expect(onExport).toHaveBeenCalledWith([savedSession], "md");
	});

	it("shows a themed menu, not a native select, and closes on Escape", () => {
		const { container } = renderPicker();
		expect(
			container.querySelector(".chat-session-actions select"),
		).toBeNull();
		fireEvent.click(
			screen.getByRole("button", { name: "Copy Saved chat" }),
		);
		const menu = screen.getByRole("menu");
		expect(menu.className).toContain("chat-format-menu");
		expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
		fireEvent.keyDown(menu, { key: "Escape" });
		expect(screen.queryByRole("menu")).toBeNull();
	});

	describe("Select all follows the filters", () => {
		const tagged: ChatSession[] = [
			{
				...savedSession,
				id: "t1",
				title: "Tagged one",
				updatedAt: 9,
				tags: ["work"],
			},
			{
				...savedSession,
				id: "t2",
				title: "Tagged two",
				updatedAt: 8,
				tags: ["work"],
			},
			{
				...savedSession,
				id: "p1",
				title: "Personal",
				updatedAt: 7,
				tags: ["home"],
			},
		];

		function enterSelectMode() {
			renderPicker({ sessions: tagged });
			fireEvent.click(
				screen.getByRole("button", { name: "Select chats" }),
			);
		}

		it("selects only the chats shown under the active tag filter", () => {
			enterSelectMode();
			fireEvent.click(
				screen.getByRole("button", { name: /Filter sessions by tag/ }),
			);
			fireEvent.click(screen.getByRole("option", { name: /work/ }));
			fireEvent.click(
				screen.getByRole("button", { name: "Select all 2" }),
			);
			expect(screen.getByText(/2 selected/)).toBeTruthy();
			expect(screen.queryByText(/hidden by filter/)).toBeNull();
		});

		it("selects only the chats matching the search box", () => {
			enterSelectMode();
			fireEvent.change(
				screen.getByPlaceholderText("Search chat history…"),
				{
					target: { value: "personal" },
				},
			);
			fireEvent.click(
				screen.getByRole("button", { name: "Select all 1" }),
			);
			expect(screen.getByText(/1 selected/)).toBeTruthy();
		});

		it("exports only the shown chats, and counts selected chats a filter hides", () => {
			const onExport = vi.fn();
			renderPicker({ sessions: tagged, onExport });
			fireEvent.click(
				screen.getByRole("button", { name: "Select chats" }),
			);
			fireEvent.click(
				screen.getByRole("button", { name: /Filter sessions by tag/ }),
			);
			fireEvent.click(screen.getByRole("option", { name: /work/ }));
			fireEvent.click(
				screen.getByRole("button", { name: "Select all 2" }),
			);
			chooseFormat("Export selected chats", "Export as JSON");
			expect(
				onExport.mock.calls[0][0].map((c: ChatSession) => c.id).sort(),
			).toEqual(["t1", "t2"]);
			expect(onExport.mock.calls[0][2]).toBe("multiple");
			// Switch the filter: earlier selections stay but are reported as hidden.
			fireEvent.click(
				screen.getByRole("button", { name: /Filter sessions by tag/ }),
			);
			fireEvent.click(screen.getByRole("option", { name: /home/ }));
			expect(screen.getByText(/2 selected/)).toBeTruthy();
			expect(screen.getByText(/2 hidden by filter/)).toBeTruthy();
			// Clear only toggles what is shown.
			fireEvent.click(
				screen.getByRole("button", { name: "Select all 1" }),
			);
			expect(screen.getByText(/3 selected/)).toBeTruthy();
		});

		it("calls the export scope all only when every chat is selected", () => {
			const onExport = vi.fn();
			renderPicker({ sessions: tagged, onExport });
			fireEvent.click(
				screen.getByRole("button", { name: "Select chats" }),
			);
			fireEvent.click(
				screen.getByRole("button", { name: "Select all 3" }),
			);
			chooseFormat("Export selected chats", "Export as Markdown");
			expect(onExport.mock.calls[0][2]).toBe("all");
		});
	});
});
