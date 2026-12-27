import type { ReactNode } from 'react';
import type { ClueCandidate } from '../../../clues/types.ts';
import type { BetterSidebarWindowsClientFace, WindowHandle } from '../../windows/types.ts';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
import type { ClueDetailTarget } from './detail.tsx';
/** Drop retained drafts (tests start from a clean browser). */
export declare function clearClueCollectionDrafts(): void;
/** The mutable close guard the hosted window reads. */
interface ClueCollectGuard {
    busy: boolean;
    handle?: WindowHandle;
}
/** Options of {@link openClueCollectionWindow}. */
interface OpenClueCollectionWindowOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly face: BetterSidebarCluesClientFace;
    readonly workspaceId: string;
    /** The snapshot this instance collects; never mutated by the caller. */
    readonly targets: readonly ClueCandidate[];
    onNotice: (message: string) => void;
    /** The still-uncommitted targets, after every landed write. */
    onPendingChange?: (pending: readonly ClueCandidate[]) => void;
    /** At least one write landed, but the batch did not fully finish. */
    onCommitted?: () => void;
    /** The whole batch landed and the window is closing. */
    onAdded?: () => void;
    /** The control that opened the window (initial placement only). */
    readonly anchor?: HTMLElement | null;
}
/** Options of {@link openClueCollectionForTarget}. */
interface OpenClueCollectionForTargetOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly face: BetterSidebarCluesClientFace;
    readonly workspaceId: string;
    readonly target: ClueDetailTarget;
    onNotice: (message: string) => void;
    onPendingChange?: (pending: readonly ClueCandidate[]) => void;
    onCommitted?: () => void;
    onAdded?: () => void;
    readonly anchor?: HTMLElement | null;
}
/**
 * The stable window id of one workspace + target set. Two `Add to pack`
 * gestures for the same resources focus the same surface; a different set is
 * a distinct instance under the same `clue-collect:` prefix.
 */
export declare function collectWindowId(workspaceId: string, targets: readonly ClueCandidate[]): string;
/**
 * Open (or focus) the collection window for a snapshot of resources.
 * @param options - host, clue face, workspace, targets and result callbacks.
 * @returns the window handle, or undefined for an empty target set.
 */
export declare function openClueCollectionWindow(options: OpenClueCollectionWindowOptions): WindowHandle | undefined;
/**
 * Resolve one detail target into a collectable candidate, then open the SAME
 * collection window. This is the bridge used by composer chips, pack windows
 * and the Tab; none of them needs a mounted clues browser.
 */
export declare function openClueCollectionForTarget(options: OpenClueCollectionForTargetOptions): Promise<WindowHandle | undefined>;
/** The interactive collection surface. */
export declare function ClueCollectPage(props: OpenClueCollectionWindowOptions & {
    readonly guard: ClueCollectGuard;
}): ReactNode;
export {};
