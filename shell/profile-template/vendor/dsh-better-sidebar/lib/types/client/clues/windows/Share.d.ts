import type { ReactNode } from 'react';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
import type { BetterSidebarWindowsClientFace, WindowHandle } from '../../windows/types.ts';
import { type ClueWindowSurface } from '../../shell/prefs.ts';
/** Options of {@link openShareWindow}. */
interface OpenShareWindowOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly workspaceId: string;
    readonly face: BetterSidebarCluesClientFace;
    /** Preselect these packs (the pack window's share action). */
    readonly packIds?: readonly string[];
    /** Initial direction (the tab's Import entry opens the import page). */
    readonly direction?: 'export' | 'import';
    readonly surface?: ClueWindowSurface;
}
/**
 * Open (or focus) the share window.
 *
 * The host focuses an existing id instead of replacing it, so a second call
 * with a new pack selection / direction publishes a request to the mounted
 * page instead of rendering a second surface.
 */
export declare function openShareWindow(options: OpenShareWindowOptions): WindowHandle;
/** The share surface. */
export declare function SharePage(props: OpenShareWindowOptions): ReactNode;
export {};
