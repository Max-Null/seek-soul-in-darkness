import type { ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import type { ParsedDiff } from '../diff/rows.ts';
import type { SessionScope } from '../shell/api.ts';
import type { SidebarDiffRef, SidebarTab } from '../shell/state.ts';
import type { CommitFileChange } from './commit-details.tsx';
import type { FileOp } from './ops.ts';
/**
 * Clamp one pane height to the pane's own bounds: never below the content
 * minimum, never above 70% of the window. Both the drag handler and the
 * RESTORE path (a height persisted under a taller window) run through this,
 * so a saved value can never open the pane taller than the viewport allows.
 */
export declare function clampPaneHeight(value: number): number;
/** What the pane is showing right now. */
export type ChangesPreview = {
    kind: 'git';
    ref: SidebarDiffRef;
} | {
    kind: 'op';
    path: string;
    op: FileOp;
    prior?: string;
};
/**
 * The render view of one html op target: the route-src iframe. Extracted
 *  (and exported) so the always-sandboxed contract is pinned directly by the
 *  sandbox spec — this surface has NO no-sandbox escape hatch.
 */
export declare function HtmlRenderPreview(props: {
    src: string;
    title: string;
}): import("react").JSX.Element;
/** One tab of the pane's optional strip. */
export interface PaneTab {
    readonly id: string;
    readonly label: string;
}
/**
 * A compact tab strip — a real tablist with roving focus: the active tab is
 * the only tab stop, and Left/Right/Home/End move focus AND selection (the
 * standard automatic-activation model). Born as the bottom pane's strip
 * (details / diff). Rendered only when the caller hosts more than one view,
 * so a diff-only preview never grows a strip. It is the flexible half of the
 * pane's strip row: the row's own chrome (border, padding, the close button
 * after it) belongs to the caller, not to the tablist.
 */
export declare function PaneTabStrip(props: {
    tabs: readonly PaneTab[];
    active: string;
    onSelect: (id: string) => void;
    className?: string;
    label?: string;
}): import("react").JSX.Element;
/** The diff tab a git preview expands into (the shell owns placement). */
export declare function diffTabOf(ref: SidebarDiffRef): SidebarTab;
/** What a caller-hosted view receives from the pane (see {@link DiffPaneProps.bodies}). */
export interface PaneBodyContext {
    /** The git target's patch parse, or null while it loads / for op targets. */
    parsed: ParsedDiff | null;
    /** The commit's changed files, in patch order ([] for non-commit targets). */
    files: readonly CommitFileChange[];
    /** Show one file of the previewed commit in the content tab. */
    onOpenFile: (path: string) => void;
    /** The file the content tab currently shows ('' before one is chosen). */
    selectedPath: string;
}
export interface DiffPaneProps {
    target: ChangesPreview;
    ctx: Context;
    scope: SessionScope;
    /** The persisted pane height (px); drag commits a new one upwards. */
    height: number;
    onHeightCommit: (height: number) => void;
    onClose: () => void;
    /** Expand the current git target into a dedicated diff tab. */
    onExpand: () => void;
    /**
     * The pane's views. The host may PIN the set (the changes tab pins
     *  details/content/diff so the panel is identical in every lens; a pinned
     *  id with nothing to show renders its empty state instead of vanishing).
     *  Omitted, the set is composed from what this target actually offers.
     */
    tabs?: readonly PaneTab[];
    /**
     * Bodies for ids the pane does not build itself (the caller's views). A
     *  body may be a function: the pane hands it what only the pane holds — the
     *  git target's patch parse, the changed-file summary and the commit file
     *  opener — so the details card can list a commit's files without loading
     *  the patch a second time.
     */
    bodies?: Readonly<Record<string, ReactNode | ((body: PaneBodyContext) => ReactNode)>>;
    /** The active tab id; an id not listed lands on the built-in home. */
    activeTab?: string;
    onSelectTab?: (id: string) => void;
}
export declare function DiffPane({ target, ctx, scope, height, onHeightCommit, onClose, onExpand, tabs, bodies, activeTab, onSelectTab }: DiffPaneProps): import("react").JSX.Element;
