/**
 * Lets commands outside the React tree ask the chat view to open Chat
 * History (optionally in Select mode). A request made before the view has
 * mounted is kept until the view subscribes.
 */
export interface ChatHistoryRequest {
	select: boolean;
}

type Listener = (request: ChatHistoryRequest) => void;

const listeners = new Set<Listener>();
let pending: ChatHistoryRequest | null = null;

export function requestChatHistory(request: ChatHistoryRequest): void {
	if (listeners.size === 0) {
		pending = request;
		return;
	}
	for (const listener of listeners) listener(request);
}

export function onChatHistoryRequest(listener: Listener): () => void {
	listeners.add(listener);
	if (pending) {
		const request = pending;
		pending = null;
		listener(request);
	}
	return () => {
		listeners.delete(listener);
	};
}
