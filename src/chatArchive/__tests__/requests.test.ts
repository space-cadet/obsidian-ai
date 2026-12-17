import { describe, expect, it, vi } from "vitest";
import { onChatHistoryRequest, requestChatHistory } from "../requests";

describe("chat history requests", () => {
	it("delivers a request made before the view subscribed, once", () => {
		requestChatHistory({ select: true });
		const first = vi.fn();
		const off = onChatHistoryRequest(first);
		expect(first).toHaveBeenCalledWith({ select: true });
		off();
		const second = vi.fn();
		const off2 = onChatHistoryRequest(second);
		expect(second).not.toHaveBeenCalled();
		off2();
	});

	it("notifies live subscribers and stops after unsubscribe", () => {
		const listener = vi.fn();
		const off = onChatHistoryRequest(listener);
		requestChatHistory({ select: false });
		expect(listener).toHaveBeenCalledTimes(1);
		off();
		requestChatHistory({ select: false });
		expect(listener).toHaveBeenCalledTimes(1);
		// leave no pending request behind for other tests
		onChatHistoryRequest(() => {})();
	});
});
