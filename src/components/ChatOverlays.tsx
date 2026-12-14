import React from "react";
import type { ChatPluginLike } from "../views/ObsidianAIChatView";
import type { ChatSession } from "../types";
import SessionPickerModal from "./presentational/SessionPickerModal";
import ContextPickerModal from "./ContextPickerModal";
import type { ExportFormat, ExportScope } from "../chatArchive";

interface ChatOverlaysProps {
	plugin: ChatPluginLike;
	savedSessions: ChatSession[];
	activeSessionId: string | null;
	showSessionPicker: boolean;
	historySelectMode: boolean;
	showContextPicker: boolean;
	onLoadSession: (sessionId: string) => void;
	onDeleteSession: (sessionId: string) => void;
	onRenameSession: (sessionId: string, title: string) => void;
	onUpdateSessionTags: (sessionId: string, tags: string[]) => void;
	onCloseSessionPicker: () => void;
	onCloseContextPicker: () => void;
	onAddContextItems: (items: import("../types").ContextItem[]) => void;
	onCopySessions: (sessions: ChatSession[], format: ExportFormat) => void;
	onExportSessions: (
		sessions: ChatSession[],
		format: ExportFormat,
		scope?: ExportScope,
	) => void;
	onImportChats: () => void;
}

const ChatOverlays: React.FC<ChatOverlaysProps> = ({
	plugin,
	savedSessions,
	activeSessionId,
	showSessionPicker,
	historySelectMode,
	showContextPicker,
	onLoadSession,
	onDeleteSession,
	onRenameSession,
	onUpdateSessionTags,
	onCloseSessionPicker,
	onCloseContextPicker,
	onAddContextItems,
	onCopySessions,
	onExportSessions,
	onImportChats,
}) => {
	return (
		<>
			{showSessionPicker && (
				<SessionPickerModal
					sessions={savedSessions}
					activeSessionId={activeSessionId}
					onLoad={onLoadSession}
					onDelete={onDeleteSession}
					onRename={onRenameSession}
					onUpdateTags={onUpdateSessionTags}
					onClose={onCloseSessionPicker}
					onCopy={onCopySessions}
					onExport={onExportSessions}
					onImport={onImportChats}
					initialSelectMode={historySelectMode}
				/>
			)}
			{showContextPicker && (
				<ContextPickerModal
					plugin={plugin}
					app={plugin.app}
					onAdd={onAddContextItems}
					onClose={onCloseContextPicker}
				/>
			)}
		</>
	);
};

export default React.memo(ChatOverlays);
