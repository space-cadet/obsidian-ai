import React from "react";
import { Menu } from "obsidian";
import { ChatPluginLike } from "../../views/ObsidianAIChatView";
import type { ProviderProfile } from "../../settings";
import ObsidianIcon from "../ObsidianIcon";
import ModelSwitcher from "./ModelSwitcher";

interface ActionBarProps {
	onNewChat: () => void;
	onLoadChat: () => void;
	onExportChat: () => void;
	/** Open the "Import chats…" picker. */
	onImportChats?: () => void;
	onOpenSync: () => void;
	onCheckForUpdates?: () => void;
	canLoad: boolean;
	plugin: ChatPluginLike;
	autoApprove: boolean;
	onToggleAutoApprove: () => void;
	autoNameSessions: boolean;
	onToggleAutoName: () => void;
	onManualRename: () => void;
	onGenerateTitle?: () => void | Promise<void>;
	onGenerateTags?: () => void | Promise<void>;
	profile: ProviderProfile;
	selectedProfileIds: Set<string>;
	resolvedSelectedProfiles?: ProviderProfile[];
	modelOverrides?: Record<string, string>;
	onModelChange?: (profileId: string, model: string) => Promise<void> | void;
	zenMode?: boolean;
	onToggleZenMode?: () => void;
	participantCount?: number;
	onToggleParticipantDropdown?: () => void;
	debateMode?: boolean;
	onToggleDebateMode?: () => void;
	searchVisible?: boolean;
	onToggleSearch?: () => void;
	relayEnabled?: boolean;
	onToggleRelay?: () => void;
	connectedUsers?: string[];
	onToggleRemoteUserDropdown?: () => void;
	remoteUserCount?: number;
}

const ActionBar: React.FC<ActionBarProps> = ({
	onNewChat,
	onLoadChat,
	onExportChat,
	onImportChats,
	onOpenSync,
	onCheckForUpdates,
	canLoad,
	plugin,
	autoApprove,
	onToggleAutoApprove,
	autoNameSessions,
	onToggleAutoName,
	onManualRename,
	onGenerateTitle,
	onGenerateTags,
	profile,
	selectedProfileIds,
	resolvedSelectedProfiles,
	modelOverrides,
	onModelChange,
	zenMode,
	onToggleZenMode,
	participantCount,
	onToggleParticipantDropdown,
	debateMode,
	onToggleDebateMode,
	searchVisible,
	onToggleSearch,
	relayEnabled,
	onToggleRelay,
	onToggleRemoteUserDropdown,
	remoteUserCount,
}) => {
	const openSettings = () => {
		(plugin.app as any).setting.open();
		(plugin.app as any).setting.openTabById(plugin.manifest.id);
	};

	const showMoreMenu = (event: React.MouseEvent) => {
		const menu = new Menu();
		menu.addItem((item) =>
			item
				.setTitle("Rename session…")
				.setIcon("pencil")
				.onClick(() => onManualRename()),
		);
		menu.addItem((item) =>
			item
				.setTitle("Auto-name new chats")
				.setIcon("text-cursor-input")
				.setChecked(autoNameSessions)
				.onClick(() => onToggleAutoName()),
		);
		if (onGenerateTitle) {
			menu.addItem((item) =>
				item
					.setTitle("Generate title")
					.setIcon("sparkles")
					.onClick(() => void onGenerateTitle()),
			);
		}
		if (onGenerateTags) {
			menu.addItem((item) =>
				item
					.setTitle("Generate tags for this session")
					.setIcon("tags")
					.onClick(() => void onGenerateTags()),
			);
		}

		menu.addSeparator();
		menu.addItem((item) =>
			item
				.setTitle("Auto-approve tool calls")
				.setIcon("bot")
				.setChecked(autoApprove)
				.onClick(() => onToggleAutoApprove()),
		);

		const hasCollaborationActions =
			(onToggleDebateMode && (participantCount ?? 0) >= 2) ||
			Boolean(onToggleRemoteUserDropdown) ||
			Boolean(onToggleRelay);
		if (hasCollaborationActions) {
			menu.addSeparator();
		}
		if (onToggleDebateMode && (participantCount ?? 0) >= 2) {
			menu.addItem((item) =>
				item
					.setTitle("Debate mode")
					.setIcon("message-circle")
					.setChecked(debateMode ?? false)
					.onClick(() => onToggleDebateMode()),
			);
		}
		if (onToggleRemoteUserDropdown) {
			menu.addItem((item) =>
				item
					.setTitle(`Room members (${remoteUserCount ?? 0})`)
					.setIcon("users")
					.onClick(() => onToggleRemoteUserDropdown()),
			);
		}
		if (onToggleRelay) {
			menu.addItem((item) =>
				item
					.setTitle(
						relayEnabled ? "Disconnect relay" : "Connect relay",
					)
					.setIcon("plug-zap")
					.setChecked(relayEnabled ?? false)
					.onClick(() => onToggleRelay()),
			);
		}

		menu.addSeparator();
		menu.addItem((item) =>
			item
				.setTitle("Export chats…")
				.setIcon("download")
				.onClick(() => onExportChat()),
		);
		if (onImportChats) {
			menu.addItem((item) =>
				item
					.setTitle("Import chats…")
					.setIcon("file-input")
					.onClick(() => onImportChats()),
			);
		}
		if (onCheckForUpdates) {
			menu.addSeparator();
			menu.addItem((item) =>
				item
					.setTitle("Check for Updates")
					.setIcon("refresh-cw")
					.onClick(onCheckForUpdates),
			);
		}
		menu.showAtMouseEvent(event.nativeEvent as MouseEvent);
	};

	return (
		<div className="chat-action-bar">
			<div className="chat-action-bar-left">
				<button
					className="chat-btn chat-icon-btn"
					onClick={onNewChat}
					title="New chat"
					aria-label="New chat"
					type="button"
				>
					<ObsidianIcon icon="plus" size={17} />
				</button>
				<button
					data-testid="history-button"
					className="chat-btn chat-icon-btn"
					onClick={onLoadChat}
					disabled={!canLoad}
					title={
						canLoad ? "Load previous session" : "No saved sessions"
					}
					aria-label={
						canLoad ? "Load previous session" : "No saved sessions"
					}
					type="button"
				>
					<ObsidianIcon icon="history" size={17} />
				</button>
				{onToggleSearch && (
					<button
						className={`chat-btn chat-icon-btn ${searchVisible ? "is-active" : ""}`}
						onClick={onToggleSearch}
						title={searchVisible ? "Hide search" : "Search chats"}
						aria-label={
							searchVisible ? "Hide chat search" : "Search chats"
						}
						type="button"
					>
						<ObsidianIcon icon="search" size={17} />
					</button>
				)}

				{/* Keep the active provider/model control immediately before Agents. */}
				<ModelSwitcher
					profile={profile}
					plugin={plugin}
					selectedProfileIds={selectedProfileIds}
					resolvedProfiles={resolvedSelectedProfiles}
					modelOverrides={modelOverrides}
					onModelChange={onModelChange}
				/>

				{onToggleParticipantDropdown && (
					<div className="chat-council-trigger">
						<button
							className={`chat-btn chat-icon-btn ${(participantCount ?? 0) > 0 ? "is-active" : ""}`}
							onClick={onToggleParticipantDropdown}
							title={
								(participantCount ?? 0) > 0
									? `${participantCount} agents in chat`
									: "Group Chat"
							}
							aria-label={`Manage agents, ${participantCount ?? 0} selected`}
							type="button"
						>
							<ObsidianIcon icon="users" size={17} />
							<span className="chat-council-badge">
								{participantCount ?? 0}
							</span>
						</button>
					</div>
				)}
				<button
					className="chat-btn chat-icon-btn"
					onClick={onOpenSync}
					title="Sync with remote"
					aria-label="Sync with remote"
					type="button"
				>
					<ObsidianIcon icon="sync" size={17} />
				</button>
				{onToggleZenMode && (
					<button
						className={`chat-btn chat-icon-btn ${zenMode ? "is-active" : ""}`}
						onClick={onToggleZenMode}
						title={zenMode ? "Exit zen mode" : "Zen mode"}
						aria-label={zenMode ? "Exit zen mode" : "Zen mode"}
						aria-pressed={zenMode ?? false}
						type="button"
					>
						<ObsidianIcon icon="maximize" size={17} />
					</button>
				)}
				<button
					className="chat-btn chat-icon-btn"
					onClick={openSettings}
					title="Settings"
					aria-label="Settings"
					type="button"
				>
					<ObsidianIcon icon="settings" size={17} />
				</button>
				<button
					className="chat-btn chat-icon-btn"
					onClick={showMoreMenu}
					title="More actions"
					aria-label="More actions"
					aria-haspopup="menu"
					type="button"
				>
					<ObsidianIcon icon="more-horizontal" size={17} />
				</button>
			</div>
		</div>
	);
};

export default ActionBar;
