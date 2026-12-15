import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useContextItems } from "../useContextItems";

const note = {
	type: "note",
	id: "n1",
	path: "A.md",
	name: "A",
} as any;

describe("useContextItems", () => {
	it("restores each chat's own context items when the active chat changes", () => {
		const plugin: any = {
			app: {
				workspace: {
					getLeavesOfType: () => [],
					on: vi.fn(),
					off: vi.fn(),
				},
			},
			settings: {},
		};
		const sessionsRef: any = {
			current: [
				{ id: "A", messages: [], contextItems: [note] },
				{ id: "B", messages: [], contextItems: [] },
			],
		};
		const activeSessionIdRef: any = { current: "A" };
		// Stable callbacks, as in the real app (state setters).
		const updateMetadata = vi.fn();
		const setWasTruncated = vi.fn();
		const closePicker = vi.fn();
		const { result, rerender } = renderHook(
			({ id }: { id: string }) =>
				useContextItems(
					plugin,
					sessionsRef,
					id,
					activeSessionIdRef,
					updateMetadata,
					setWasTruncated,
					closePicker,
				),
			{ initialProps: { id: "A" } },
		);
		expect(result.current.contextItems).toEqual([note]);

		activeSessionIdRef.current = "B";
		act(() => rerender({ id: "B" }));
		expect(result.current.contextItems).toEqual([]);
		expect(result.current.contextItemsRef.current).toEqual([]);
		// The new chat must not be given the previous chat's notes.
		expect(updateMetadata).not.toHaveBeenCalledWith("B", expect.anything());

		activeSessionIdRef.current = "A";
		act(() => rerender({ id: "A" }));
		expect(result.current.contextItems).toEqual([note]);
	});
});
