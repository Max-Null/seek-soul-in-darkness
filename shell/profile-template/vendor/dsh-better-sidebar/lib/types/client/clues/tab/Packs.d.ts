import type { ReactNode } from 'react';
import type { CluePack } from '../../../clues/types.ts';
import type { BetterSidebarWindowsClientFace } from '../../windows/types.ts';
import type { BetterSidebarCluesClientFace } from '../registry.ts';
/** Props of the pack library. */
export interface CluePacksSectionProps {
    readonly workspaceId: string;
    readonly face: BetterSidebarCluesClientFace;
    /** The window host that owns the create-pack surface. */
    readonly windows: BetterSidebarWindowsClientFace;
    /** Whether the page is on screen (a hidden tab body performs no query). */
    readonly visible: boolean;
    /** Reload the visible shelf after a collection mutation elsewhere in the tab. */
    readonly refreshRevision?: number;
    /** This tab descriptor's plugin settings blob (recent-use order). */
    readonly settings: Record<string, unknown>;
    /** Persist the sparse plugin settings blob (recent-use order only). */
    onSettingsChange: (next: Record<string, unknown>) => void;
    /** Insert one pack reference into the draft; returns whether the chip landed. */
    onInsertPack: (pack: CluePack) => boolean;
    /** Open the S6 pack management window. */
    onOpenPack: (pack: CluePack) => void;
    /** Open the S6 share/import window. */
    onImport: () => void;
    onNotice: (message: string) => void;
    /**
     * Whether this shelf's own floating task (the create-pack window) is open.
     * The tab owner pins the workspace/scope while it is true so a create that
     * outlives a workspace switch still lands in its original shelf.
     */
    onTaskOpenChange?: (open: boolean) => void;
}
/** The pack library section. */
export declare function CluePacksSection(props: CluePacksSectionProps): ReactNode;
