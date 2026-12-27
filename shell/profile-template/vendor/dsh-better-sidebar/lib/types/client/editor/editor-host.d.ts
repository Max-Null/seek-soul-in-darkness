import type { Context } from '../../shared/context-types.ts';
import type { ClueSelectionActionTarget } from '../clues/selection-actions.tsx';
import type { SessionScope } from '../shell/api.ts';
import type { SidebarStore, SidebarTab } from '../shell/state.ts';
/** Project this exact file against the live registered workspace, never the session cwd. */
export declare function editorSelectionTargetOf(ctx: Context, sessionId: string, path: string): ClueSelectionActionTarget | undefined;
export declare function EditorHost(props: {
    ctx: Context;
    store: SidebarStore;
    scope: SessionScope;
    tab: SidebarTab;
    /**
     * Whether this tab is the active one with its panel open: a parked tab
     *  must not keep polling (the workbench keeps every tab body mounted).
     */
    visible?: boolean;
    expanded: string[];
    revealed: string[];
    onToggleDir: (path: string) => void;
    onReferenceFile: (path: string, isDir: boolean) => void;
    /**
     * Append a row's absolute path to the composer draft (passed through to
     *  the explorer tree; absent → no "add to conversation" row).
     */
    onAddToConversation?: (path: string, isDir: boolean) => void;
}): import("react").JSX.Element;
