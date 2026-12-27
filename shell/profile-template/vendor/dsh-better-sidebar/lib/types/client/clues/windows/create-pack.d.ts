import type { CluePack } from '../../../clues/types.ts';
import type { BetterSidebarWindowsClientFace, WindowHandle } from '../../windows/types.ts';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
/** The stable window id of one workspace's creation surface. */
export declare function createPackWindowId(workspaceId: string): string;
/** Options of {@link openCreatePackWindow}. */
interface OpenCreatePackWindowOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly face: BetterSidebarCluesClientFace;
    readonly workspaceId: string;
    /** Called once, AFTER the window has closed, with the created pack. */
    onCreated: (pack: CluePack) => void;
    /** Released exactly once when the window actually closes — including Cancel. */
    onClosed?: () => void;
    /** The tab's shared notice channel (used for a failed create). */
    onNotice: (message: string) => void;
    /** The control that opened the window (places it; no focus stealing). */
    readonly anchor?: HTMLElement | null;
}
/**
 * Open (or focus) the create-pack window for one workspace.
 * @param options - window host, clue face, workspace and the result callbacks.
 */
export declare function openCreatePackWindow(options: OpenCreatePackWindowOptions): WindowHandle;
export {};
