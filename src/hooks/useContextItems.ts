import {
	useState,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
} from "react";
import { WorkspaceLeaf, MarkdownView } from "obsidian";
import type { ChatPluginLike } from "../views/ObsidianAIChatView";
import type { ChatSession, ContextItem } from "../types";
import { sameContextItems, contextItemKey } from "../lib/contextUtils";
import { makeId } from "../lib/sessionUtils";

export interface UseContextItemsResult {
	contextItems: ContextItem[];
	setContextItems: React.Dispatch<React.SetStateAction<ContextItem[]>>;
	contextItemsRef: React.MutableRefObject<ContextItem[]>;
	targetNoteName: string | null;
	setTargetNoteName: React.Dispatch<React.SetStateAction<string | null>>;
	handleToggleActiveNote: () => void;
	handleRemoveContextItem: (id: string) => void;
	handleAddMention: (item: ContextItem) => void;
	handleAddContextItems: (items: ContextItem[]) => void;
}

export function useContextItems(
	plugin: ChatPluginLike,
	sessionsRef: React.MutableRefObject<ChatSession[]>,
	activeSessionId: string | null,
	activeSessionIdRef: React.MutableRefObject<string | null>,
	updateSessionMetadata: (
		sessionId: string,
		patch: Partial<Omit<ChatSession, "id" | "messages">>,
	) => void,
	setWasTruncated: (v: boolean) => void,
	onCloseContextPicker: () => void,
): UseContextItemsResult {
	const [contextItems, setContextItemsState] = useState<ContextItem[]>([]);
	const [targetNoteName, setTargetNoteName] = useState<string | null>(null);
	const contextItemsRef = useRef<ContextItem[]>([]);
	const setContextItems = useCallback<
		React.Dispatch<React.SetStateAction<ContextItem[]>>
	>((next) => {
		const resolved =
			typeof next === "function" ? next(contextItemsRef.current) : next;
		contextItemsRef.current = resolved;
		setContextItemsState(resolved);
	}, []);

	// Track last focused markdown leaf
	const lastMarkdownLeafRef = useRef<WorkspaceLeaf | null>(null);

	useEffect(() => {
		const initLeaf =
			plugin.app.workspace.getLeavesOfType("markdown")[0] ?? null;
		if (initLeaf?.view instanceof MarkdownView) {
			lastMarkdownLeafRef.current = initLeaf;
			setTargetNoteName(
				(initLeaf.view as MarkdownView).file?.basename ?? null,
			);
		}

		const onLeafChange = (leaf: WorkspaceLeaf | null) => {
			if (leaf?.view instanceof MarkdownView) {
				lastMarkdownLeafRef.current = leaf;
				setTargetNoteName(
					(leaf.view as MarkdownView).file?.basename ?? null,
				);
			}
		};

		plugin.app.workspace.on("active-leaf-change", onLeafChange as any);
		return () =>
			plugin.app.workspace.off("active-leaf-change", onLeafChange as any);
	}, [plugin]);

	// Sync contextItems when the active session changes. The session id is a
	// dependency (a ref would never re-run this effect) and the layout effect
	// runs before the persist effect below, so a session never inherits the
	// previous session's notes.
	const prevActiveSessionIdRef = useRef<string | null>(null);
	useLayoutEffect(() => {
		if (activeSessionId === prevActiveSessionIdRef.current) return;
		prevActiveSessionIdRef.current = activeSessionId;
		const s = sessionsRef.current.find((s) => s.id === activeSessionId);
		const sessionItems = s?.contextItems ?? [];
		if (!sameContextItems(contextItemsRef.current, sessionItems)) {
			setContextItems(sessionItems);
		}
		setWasTruncated(false);
	}, [activeSessionId, sessionsRef, setWasTruncated, setContextItems]);

	// Persist contextItems to the current session whenever they change
	useEffect(() => {
		const currentActiveId = activeSessionIdRef.current;
		if (!currentActiveId) return;
		const current = sessionsRef.current.find(
			(s) => s.id === currentActiveId,
		);
		if (!current || sameContextItems(current.contextItems, contextItems))
			return;
		updateSessionMetadata(currentActiveId, { contextItems });
		setWasTruncated(false);
	}, [
		contextItems,
		sessionsRef,
		activeSessionIdRef,
		updateSessionMetadata,
		setWasTruncated,
	]);

	const handleToggleActiveNote = useCallback(() => {
		setContextItems((prev) => {
			const hasActive = prev.some((i) => i.type === "active-note");
			if (hasActive) {
				return prev.filter((i) => i.type !== "active-note");
			}
			return [...prev, { type: "active-note", id: makeId() }];
		});
	}, []);

	const handleRemoveContextItem = useCallback((id: string) => {
		setContextItems((prev) => prev.filter((i) => i.id !== id));
	}, []);

	const handleAddContextItems = useCallback(
		(items: ContextItem[]) => {
			setContextItems((prev) => {
				const existing = new Set(
					prev.map((i) => {
						if (i.type === "note") return `note:${i.path}`;
						if (i.type === "folder") return `folder:${i.path}`;
						if (i.type === "tag") return `tag:${i.tag}`;
						return `active:${i.id}`;
					}),
				);
				const merged = [...prev];
				for (const item of items) {
					const key =
						item.type === "note"
							? `note:${item.path}`
							: item.type === "folder"
								? `folder:${item.path}`
								: item.type === "tag"
									? `tag:${item.tag}`
									: `active:${item.id}`;
					if (!existing.has(key)) {
						existing.add(key);
						merged.push(item);
					}
				}
				return merged;
			});
			onCloseContextPicker();
		},
		[onCloseContextPicker],
	);

	const handleAddMention = useCallback(
		(item: ContextItem) => {
			handleAddContextItems([item]);
		},
		[handleAddContextItems],
	);

	return {
		contextItems,
		setContextItems,
		contextItemsRef,
		targetNoteName,
		setTargetNoteName,
		handleToggleActiveNote,
		handleRemoveContextItem,
		handleAddMention,
		handleAddContextItems,
	};
}
