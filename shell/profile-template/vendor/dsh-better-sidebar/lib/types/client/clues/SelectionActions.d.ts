/**
 * UI19 selection actions: the ONE menu a rendered clue body (and the shared
 * text editor) opens for a non-empty text selection.
 *
 * Two integration seams, deliberately separate:
 * - `ResourceSelectionActions` wraps a rendered body/comments surface with the
 *   metadata the menu needs and captures native selections inside it;
 * - `setClueSelectionActionContext` is the page-wide bridge the parent
 *   installs once to supply `onInsert` (and, when the wrapper is not in the
 *   tree, the workspace/resource target the text editor should use).
 *
 * The menu itself never reads or mutates the composer draft. `insert` routes
 * through the bridge; every other action sends the RAW selected text to the
 * typed `clues.actions.start` wire method, where the host owns the agent turn.
 */
import { type MutableRefObject, type ReactNode } from 'react';
import type { PendingReference } from '../sidechat/conversation-draft.ts';
import { type SelectionSettings } from '../../shared/selection-settings.ts';
import type { ClueClientResourceInput } from './api.ts';
/** Every menu entry, in visual order. */
export declare const CLUE_SELECTION_ACTIONS: readonly ["insert", "explain", "rewrite", "expand", "humanize", "custom", "continue", "shorten", "translate"];
/** One menu entry. */
export type ClueSelectionAction = (typeof CLUE_SELECTION_ACTIONS)[number];
/** One server-owned selection action (insert is local-only). */
type ClueSelectionServerAction = Exclude<ClueSelectionAction, 'insert'>;
/** The exact request payload of `clues.actions.start`. */
export interface ClueSelectionActionRequest {
    readonly workspaceId: string;
    readonly sessionId: string;
    readonly resource: ClueClientResourceInput;
    readonly action: ClueSelectionServerAction;
    readonly target: 'main' | 'side';
    /** One user intent; retained when that same intent is explicitly retried. */
    readonly requestId: string;
    readonly selection: string;
    /**
     * Comment selections are read-only apart from insertion: the server rejects
     * every action except `explain` when this is true.
     */
    readonly comment?: boolean;
    readonly instruction?: string;
    readonly actionLabel?: string;
    readonly prepareOnly?: boolean;
}
/** The editor identity a bridge target must match before it can be used. */
export interface ClueSelectionActionScope {
    readonly sessionId?: string;
    readonly path?: string;
}
/** The transport seam (tests and integration may replace it). */
type ClueSelectionActionStarter = (request: ClueSelectionActionRequest) => Promise<unknown>;
/**
 * Replace the default typed wire transport. Passing `undefined` restores it.
 * @internal Used by tests and the host-side integration seam.
 */
export declare function setClueSelectionActionStarter(starter: ClueSelectionActionStarter | undefined): void;
/** The live document is page-owned so lazy editor and core never diverge. */
export declare function setSelectionMenuSettings(settings: SelectionSettings, language: () => string): void;
export declare function useSelectionMenuSettings(): SelectionSettings;
/** Send one selection action through `clues.actions.start`. */
export declare function startClueSelectionAction(request: ClueSelectionActionRequest): Promise<unknown>;
/** One insert decision: the parent appends the payload to its composer draft. */
export interface ClueSelectionInsertInput {
    readonly target?: 'main' | 'side';
    readonly clueId?: string;
    /** Present when the wrapper/bridge knows the owning clue target. */
    readonly workspaceId?: string;
    readonly sessionId?: string;
    readonly resource?: ClueClientResourceInput;
    /** The RAW selected text (never the shortened insert projection). */
    readonly selection: string;
    /** The formatted text a composer insert should append. */
    readonly insert: string;
    /** Compact chip metadata; full text is expanded only on send. */
    readonly reference?: PendingReference;
}
/** The parent-installed insert callback; `false` may mean "refused". */
export type ClueSelectionInsertHandler = (input: ClueSelectionInsertInput) => boolean | void | Promise<boolean | void>;
/**
 * The page-wide bridge. It survives a component tree with no
 * `ResourceSelectionActions` wrapper (the shared TextEditor uses the target
 * fields; a bare bridge supplies `onInsert` only).
 */
interface ClueSelectionActionContext {
    readonly workspaceId?: string;
    readonly sessionId?: string;
    readonly resource?: ClueClientResourceInput;
    readonly comment?: boolean;
    /**
     * Exact editor file for a TextEditor bridge target. A target without this
     * must not be applied implicitly to whichever editor happens to render.
     */
    readonly path?: string;
    readonly onInsert?: ClueSelectionInsertHandler;
}
/** Install (or clear) the parent bridge, notifying subscribers from every bundle. */
export declare function setClueSelectionActionContext(context: ClueSelectionActionContext | null): void;
/** The current page-owned bridge value (including event-time reads after HMR). */
export declare function getClueSelectionActionContext(): ClueSelectionActionContext | undefined;
/** Subscribe across bundles; the idempotent disposer releases this listener. */
export declare function subscribeClueSelectionActionContext(listener: () => void): () => void;
/** One resolved target the menu can address. */
export interface ClueSelectionActionTarget {
    readonly workspaceId: string;
    readonly sessionId: string;
    readonly resource: ClueClientResourceInput;
    readonly comment?: boolean;
    readonly writable?: boolean;
    readonly onInsert?: ClueSelectionInsertHandler;
}
/** Subscribe to the module bridge (the editor's legacy insert fallback uses it). */
export declare function useClueSelectionActionContext(): ClueSelectionActionContext | undefined;
/** One menu anchor (viewport coordinates, like `SelectionPopup`). */
interface SelectionActionMenuProps {
    readonly workspaceId?: string;
    readonly sessionId: string;
    readonly resource?: ClueClientResourceInput;
    readonly selection: string;
    /** The formatted composer insert; never substituted for `selection`. */
    readonly insert: string;
    readonly reference?: PendingReference;
    readonly comment?: boolean;
    readonly writable?: boolean;
    readonly left: number;
    readonly top: number;
    /** Lower viewport edge of the selection band; prevents below-placement from covering multi-line selections. */
    readonly bottom?: number;
    readonly onInsert?: ClueSelectionInsertHandler;
    onClose?(): void;
    /** The hook's whole-surface ref, so its outside-click guard keeps the menu. */
    readonly containerRef?: MutableRefObject<HTMLElement | null>;
}
/**
 * The presentational menu. Both the wrapper and the shared TextEditor render
 * this same component in a portal, so keyboard, dismissal and wire behavior
 * cannot drift between surfaces.
 */
export declare function SelectionActionMenu(props: SelectionActionMenuProps): ReactNode;
/** Props of the wrapper surface. */
interface ResourceSelectionActionsProps {
    readonly onInsert?: ClueSelectionInsertHandler;
    readonly workspaceId: string;
    readonly sessionId: string;
    readonly resource: ClueClientResourceInput;
    readonly children?: ReactNode;
    readonly writable?: boolean;
    /** Comments offer only translation and insertion, never source edits. */
    readonly comment?: boolean;
}
/**
 * Wrap a rendered clue body/comments surface with the selection menu. The
 * wrapper is layout-neutral (`display: contents`); the first element child is
 * the observer surface, so a tab switch/collapse still dismisses the menu.
 */
export declare function ResourceSelectionActions(props: ResourceSelectionActionsProps): ReactNode;
export {};
