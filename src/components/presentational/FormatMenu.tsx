import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { ObsidianIcon } from "../ObsidianIcon";
import type { ExportFormat } from "../../chatArchive";

const FORMATS: { value: ExportFormat; label: string; hint: string }[] = [
	{ value: "md", label: "Markdown", hint: ".md" },
	{ value: "json", label: "JSON", hint: ".json" },
	{ value: "jsonl", label: "JSONL", hint: ".jsonl" },
];

interface FormatMenuProps {
	/** "Copy" or "Export": the verb shown in the menu. */
	action: "Copy" | "Export";
	onSelect: (format: ExportFormat) => void;
	/** Accessible name, e.g. "Export Saved chat". */
	label: string;
	disabled?: boolean;
	/** icon-only square button (chat rows) or labelled button (selection bar). */
	variant: "icon" | "labelled";
	primary?: boolean;
	title?: string;
}

const MENU_GAP = 5;
const VIEWPORT_MARGIN = 8;

/**
 * Themed replacement for the native <select> format pickers: the system
 * dropdown ignores the Obsidian theme (white sheet on dark themes, radio
 * buttons on mobile). Same look as the tag-filter menu.
 */
const FormatMenu: React.FC<FormatMenuProps> = ({
	action,
	onSelect,
	label,
	disabled,
	variant,
	primary,
	title,
}) => {
	const [open, setOpen] = useState(false);
	const [position, setPosition] = useState<React.CSSProperties>({});
	const triggerRef = useRef<HTMLButtonElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const menuId = useId();

	const close = useCallback((restoreFocus: boolean) => {
		setOpen(false);
		if (restoreFocus) triggerRef.current?.focus();
	}, []);

	// Position under the trigger (fixed, so the scrolling list can't clip it);
	// flip above when there isn't room, and keep inside the viewport.
	useEffect(() => {
		if (!open) return;
		const place = () => {
			const trigger = triggerRef.current;
			const menu = menuRef.current;
			if (!trigger || !menu) return;
			const rect = trigger.getBoundingClientRect();
			const width = menu.offsetWidth;
			const height = menu.offsetHeight;
			// Stay inside the dialog (or the window) so the menu never spills
			// past the edge of the surface it belongs to.
			const bounds = (
				trigger.closest(".chat-modal") ?? document.documentElement
			).getBoundingClientRect();
			const minLeft = Math.max(bounds.left, 0) + VIEWPORT_MARGIN;
			const maxRight =
				Math.min(bounds.right, window.innerWidth) - VIEWPORT_MARGIN;
			const below = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
			const placeAbove = below < height + MENU_GAP && rect.top > below;
			const top = placeAbove
				? Math.max(VIEWPORT_MARGIN, rect.top - height - MENU_GAP)
				: rect.bottom + MENU_GAP;
			const left = Math.max(
				minLeft,
				Math.min(rect.left, maxRight - width),
			);
			setPosition({ top, left });
		};
		place();
		menuRef.current?.querySelector<HTMLElement>("button")?.focus();
		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Node;
			if (
				menuRef.current?.contains(target) ||
				triggerRef.current?.contains(target)
			)
				return;
			close(false);
		};
		document.addEventListener("pointerdown", onPointerDown, true);
		window.addEventListener("resize", place);
		window.addEventListener("scroll", place, true);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown, true);
			window.removeEventListener("resize", place);
			window.removeEventListener("scroll", place, true);
		};
	}, [open, close]);

	const onMenuKeyDown = (event: React.KeyboardEvent) => {
		if (event.key === "Escape") {
			event.preventDefault();
			// Keep Escape from also closing Chat History.
			event.stopPropagation();
			close(true);
			return;
		}
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
		event.preventDefault();
		const items = Array.from(
			menuRef.current?.querySelectorAll<HTMLElement>("button") ?? [],
		);
		const index = items.indexOf(document.activeElement as HTMLElement);
		const next =
			event.key === "ArrowDown"
				? (index + 1) % items.length
				: (index - 1 + items.length) % items.length;
		items[next]?.focus();
	};

	const isIcon = variant === "icon";
	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				className={
					isIcon
						? "chat-session-action-button chat-format-trigger"
						: "chat-history-bulk-select" +
							(primary ? " mod-cta" : "")
				}
				aria-label={label}
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={open ? menuId : undefined}
				title={title ?? label}
				disabled={disabled}
				onClick={(event) => {
					event.stopPropagation();
					setOpen((value) => !value);
				}}
			>
				<ObsidianIcon
					icon={action === "Copy" ? "copy" : "download"}
					size={16}
				/>
				{!isIcon && (
					<>
						<span>{action}</span>
						<ObsidianIcon icon="chevron-down" size={14} />
					</>
				)}
			</button>
			{open && (
				<div
					ref={menuRef}
					id={menuId}
					className="chat-format-menu"
					role="menu"
					aria-label={`${action} format`}
					style={position}
					onKeyDown={onMenuKeyDown}
					onClick={(event) => event.stopPropagation()}
				>
					<div className="chat-format-menu-heading">{action} as</div>
					{FORMATS.map((format) => (
						<button
							key={format.value}
							type="button"
							role="menuitem"
							className="chat-format-menu-item"
							onClick={() => {
								close(true);
								onSelect(format.value);
							}}
						>
							<span className="chat-format-menu-item-label">
								{action} as {format.label}
							</span>
							<span className="chat-format-menu-item-hint">
								{format.hint}
							</span>
						</button>
					))}
				</div>
			)}
		</>
	);
};

export default FormatMenu;
