import type { ReactNode, RefObject } from 'react';
import type { WindowBox } from '../windows/geometry.ts';
export type { WindowBox };
export interface FloatingWindowProps {
    /** Title-bar text (also the dialog's accessible name). */
    title: string;
    /** Close (the button, or Escape). */
    onClose: () => void;
    /** Initial size; omitted → 70% × 60% of the viewport, then clamped. */
    initialSize?: {
        width: number;
        height: number;
    };
    /** Resize floor; omitted → 320 × 240. */
    minSize?: {
        width: number;
        height: number;
    };
    /**
     * Where the window first appears: just below-right of this element (the
     * row that opened it). Omitted / off-screen anchors centre it.
     */
    anchor?: HTMLElement | null;
    /**
     * Toolbar actions (resource actions), left of the window controls. The
     * legacy `actions` prop is the same row — the title bar itself carries only
     * identity, navigation and window controls.
     */
    actions?: ReactNode;
    /** Explicit toolbar contents; wins over `actions` when both are given. */
    toolbar?: ReactNode;
    /** Bottom action row (a job's follow switch + stop control). */
    footer?: ReactNode;
    /**
     * The scrollable body element, for callers that follow a live tail. The
     * caller scrolls it; the window owns its size and its overflow.
     */
    bodyRef?: RefObject<HTMLDivElement>;
    /**
     * How the body stacks its children. `fill` (default) stretches content to
     * the available width and height without shell padding. Explicit `scroll`
     * flows long logs or tables from the top in the body scroll container.
     */
    bodyLayout?: 'scroll' | 'fill';
    /** Controlled geometry (the public window host owns the box). */
    box?: WindowBox;
    /** Controlled geometry commit (drag/resize). */
    onBoxChange?: (box: WindowBox) => void;
    /** Controlled maximize state; omitted = this component owns it. */
    maximized?: boolean;
    /** Controlled maximize toggle. */
    onMaximizeChange?: (maximized: boolean) => void;
    /** Hide the maximize control (a compact confirmation surface). */
    maximizable?: boolean;
    /** Controlled z-index; omitted = the unified layer slot. */
    zIndex?: number;
    /** Stable layer identity for the window host's `focus()` raise. */
    layerKey?: string;
    /** Title-bar leading control (the in-surface back button). */
    titleLeading?: ReactNode;
    /** Unsaved-edit marker in the title bar. */
    dirty?: boolean;
    /** A source-owned save is in flight (rendered explicitly). */
    saving?: boolean;
    /** Draft guard for the close control + Escape. False keeps the window open. */
    onBeforeClose?: () => boolean | Promise<boolean>;
    /** Close-button accessible name; defaults to the shared "Close" copy. */
    closeLabel?: string;
    /** Stable portal container; moving this node preserves the entire live frame. */
    portalTarget?: HTMLElement;
    /** Native sidebar presentation of this very same frame. */
    docked?: boolean;
    onDock?: () => void;
    onFloat?: () => void;
    children: ReactNode;
}
/**
 * Render a persistent floating window. The caller owns WHAT is shown (body,
 * toolbar, footer); this component owns the frame, the geometry, the two drag
 * gestures and the dismissal contract (close control + Escape only).
 */
export declare function FloatingWindow(props: FloatingWindowProps): ReactNode;
