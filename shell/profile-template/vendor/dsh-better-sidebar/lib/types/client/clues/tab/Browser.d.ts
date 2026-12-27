import type { MutableRefObject, ReactNode } from 'react';
import type { ClueCandidate, JsonValue } from '../../../clues/types.ts';
import type { BetterSidebarWindowsClientFace } from '../../windows/types.ts';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
import type { ClueDetailTarget } from '../windows/detail.tsx';
/** The persisted range per source id (JSON value, absent = not chosen). */
type ClueScopes = Readonly<Record<string, JsonValue | undefined>>;
/** Imperative seam the tab uses to start a collection from a detail window. */
interface ClueBrowserController {
    /** Add one resource to a pack through the SAME collection window/CAS flow. */
    addToPack: (target: ClueDetailTarget) => void;
}
/** Props of the browser. */
interface ClueBrowserProps {
    readonly workspaceId: string;
    readonly face: BetterSidebarCluesClientFace;
    readonly windows: BetterSidebarWindowsClientFace;
    readonly visible: boolean;
    readonly sourcePreferences?: Readonly<Record<string, boolean>>;
    /** Last source the reader chose; an unset or disabled id falls back to the first. */
    readonly initialSourceId?: string;
    /** Persist the reader's explicit source choice. */
    onSourceChange?: (sourceId: string) => void;
    readonly scopes: ClueScopes;
    onScopeChange: (sourceId: string, scope: JsonValue | undefined) => void;
    onOpenDetail: (target: ClueDetailTarget) => void;
    /** Parent resolves this workspace locator and reveals it in the native file tree. */
    onRevealFile?: (candidate: ClueCandidate) => void;
    /** Insert one stable clue id into the draft; returns whether the chip landed. */
    onInsertClue: (clueId: string, title: string) => boolean;
    /** The tab registers its detail-window collection bridge here. */
    readonly controllerRef?: MutableRefObject<ClueBrowserController | null>;
    onOpenSettings: () => void;
    onNotice: (message: string) => void;
    onPacksChanged?: () => void;
    onTaskOpenChange?: (open: boolean) => void;
}
/** The multi-source browser. */
export declare function ClueBrowser(props: ClueBrowserProps): ReactNode;
export {};
