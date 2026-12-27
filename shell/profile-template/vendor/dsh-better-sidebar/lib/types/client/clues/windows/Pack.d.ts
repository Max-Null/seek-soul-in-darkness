import type { ReactNode } from 'react';
import type { CluePack, JsonValue } from '../../../clues/types.ts';
import type { ClueWindowSurface } from '../../shell/prefs.ts';
import type { BetterSidebarWindowsClientFace, WindowHandle } from '../../windows/types.ts';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
import type { ClueDetailTarget } from './detail.tsx';
/** The workspace the pack belongs to (display only; never used to guess). */
interface PackWorkspaceChoice {
    readonly workspaceId: string;
    readonly title: string;
}
/** The mutable guard the window's close handler reads. */
export interface PackDraftGuard {
    dirty: boolean;
    /** Called by the page whenever the draft dirtiness changes. */
    notify?: (dirty: boolean) => void;
}
/** Options of {@link openPackManagementWindow}. */
interface PackManagementOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly workspaceId: string;
    readonly face: BetterSidebarCluesClientFace;
    readonly workspaces: readonly PackWorkspaceChoice[];
    readonly pack: CluePack;
    readonly sessionId?: string;
    onInsertClue: (clueId: string, title: string) => boolean;
    onInsertPack: (pack: CluePack) => boolean;
    onNotice: (message: string) => void;
    /** Collection bridge supplied by the tab (same one the detail window uses). */
    onAddToPack?: (target: ClueDetailTarget) => void;
    /** Persisted per-source ranges (same document the tab browser writes). */
    readonly scopes?: Readonly<Record<string, JsonValue | undefined>>;
    /** Persist one explicitly chosen range (same shape as the tab browser). */
    onScopeChange?: (sourceId: string, scope: JsonValue | undefined) => void;
    readonly surface?: ClueWindowSurface;
}
/**
 * Open (or focus) the pack management window.
 * @param options - window host, clue face, the workspaces and the pack.
 */
export declare function openPackManagementWindow(options: PackManagementOptions): WindowHandle;
/** The interactive pack management surface. */
export declare function PackManagementPage(props: PackManagementOptions & {
    readonly guard: PackDraftGuard;
}): ReactNode;
export {};
