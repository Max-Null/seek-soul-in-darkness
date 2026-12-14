import type { WindowHandle } from '../../windows/types.ts';
import type { BetterSidebarWindowsClientFace } from '../../windows/types.ts';
import type { ClueReadResult, JsonValue, Locator } from '../../../clues/types.ts';
import { type ClueClientResourceInput, type ClueDataChange } from '../api.ts';
import type { ClueWorkspaceChoice } from '../workspace-id.ts';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
import { type ClueWindowSurface } from '../../shell/prefs.ts';
import { type ClueResourceInfo } from '../ResourceSummary.tsx';
/**
 * One data-change event of the shared clue cache: a library write (a save or
 * ensure changed the workspace) or an actual authorization boundary (the
 * account/credentials behind a source changed). The cache branch exports the
 * listener and notifier; this module resolves them lazily until integration.
 */
export type ClueDetailDataChange = ClueDataChange;
export type ClueDetailDataChangeListener = (change: ClueDetailDataChange) => void;
/**
 * The synchronous read-cache seam the cache branch exposes from
 * `client/clues/api.ts` (`peekClueRead` / `invalidateClueRead` /
 * `subscribeClueDataChanges`). The module is resolved lazily so this branch
 * compiles before that integration lands; once it lands the lookups resolve to
 * the shared cache with no call-site change.
 */
export interface ClueDetailReadCache {
    peek(workspaceId: string, input: ClueClientResourceInput): ClueReadResult | undefined;
    invalidate(workspaceId: string, input: ClueClientResourceInput): void;
    /** Production shared-cache subscription; tests may inject a fake listener. */
    subscribe?(listener: ClueDetailDataChangeListener): () => void;
}
/** One clue resource address the browser can open. */
export interface ClueDetailTarget {
    readonly sourceId: string;
    readonly typeId: string;
    /** The persisted stable id, when the row already is a clue. */
    readonly clueId?: string;
    readonly locator?: Locator;
    readonly title: string;
    /** Source/UI subtitle snapshot; persisted through `ensure`. */
    readonly subtitle?: string;
    /** Source-owned display metadata already known by the opening row. */
    readonly info?: ClueResourceInfo;
}
/** Options of {@link openClueDetailWindow}. */
interface ClueDetailWindowOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly face: BetterSidebarCluesClientFace;
    readonly workspaceId: string;
    readonly target: ClueDetailTarget;
    readonly sessionId?: string;
    readonly surface?: ClueWindowSurface;
    /** Explicit workspaces the binding panel can offer (never guessed). */
    readonly workspaces?: readonly ClueWorkspaceChoice[];
    /** Test/integration seam for the shared synchronous read cache. */
    readonly readCache?: ClueDetailReadCache;
    /** Insert one stable clue id into the draft (the footer's insert action). */
    onInsertClue?(clueId: string, title: string): boolean;
    /**
     * Add this resource to a clue pack. The tab supplies this by reusing its
     * browser collection window (selection + one explicit CAS write); the detail
     * window never grows a second write path.
     */
    onAddToPack?(target: ClueDetailTarget): void;
}
/** The window id of one detail target (stable across repeated opens). */
export declare function clueDetailWindowId(target: ClueDetailTarget): string;
/**
 * A credential-free original-resource URL for one locator.
 *
 * Feishu locators carry the public web URL; GitHub locators carry only the
 * structured identity, so the canonical issue/PR URL is rebuilt from
 * host/owner/repo/kind/number (never from a title or a token). URLs with
 * embedded credentials are refused.
 */
export declare function sourceUrlOf(locator: JsonValue | undefined): string | undefined;
/**
 * Fill metadata gaps from the source-owned task body (the read/edit payload is
 * authoritative for completion even when a list row had no snapshot yet), and
 * patch the normalized completion fields after a successful save.
 */
export declare function deriveTaskInfo(format: string, data: JsonValue, base: ClueResourceInfo | undefined, mode?: 'fill' | 'saved', savedAt?: string): ClueResourceInfo | undefined;
/**
 * Open (or focus) the detail window of one resource.
 * @param options - window host, clue face, workspace and the resource address.
 * @returns the window handle.
 */
export declare function openClueDetailWindow(options: ClueDetailWindowOptions): WindowHandle;
export {};
