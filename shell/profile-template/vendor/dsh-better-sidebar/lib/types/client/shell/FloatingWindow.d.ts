/**
 * The plugin's reusable PERSISTENT floating window: a draggable, resizable,
 * body-portaled card with its own title bar, close button and scrolling body.
 *
 * Why a second window primitive next to {@link AnchoredPopover}: that one is a
 * POPOVER — it is anchored to an element, sized to its content, and dismissed
 * by any interaction outside it (outside mousedown, window blur, its anchor
 * leaving the viewport). That contract is exactly wrong for a surface the
 * reader WATCHES for minutes: a job's output must survive clicking elsewhere,
 * must not grow past the viewport, and must keep its place while the work
 * runs. This component therefore carries the opposite lifecycle — only the
 * close control and Escape end it — plus the two interactions a watched pane
 * needs: move it out of the way, and resize it to the log at hand.
 *
 * Since S6 it is also the SHELL of the public window host:
 * - geometry can be controlled (`box` + `onBoxChange`) so the host keeps the
 *   reader's placement across content updates;
 * - maximize/restore is built in (controlled through `maximized` +
 *   `onMaximizeChange`, or owned internally by the legacy callers);
 * - `onBeforeClose` is the draft guard for the close button AND Escape;
 * - z-order and Escape are shared with every other mounted window through
 *   {@link useWindowLayer}: Escape closes only the TOP window, and a pointer
 *   or focus raise brings a window above its siblings;
 * - the title bar carries identity/navigation/window controls only; resource
 *   actions render on a toolbar row below it, and primary actions stay in the
 *   stable footer.
 *
 * Mechanics reuse the two proven patterns of this codebase rather than
 * inventing a third: the MOVE rides window-level pointer listeners (the
 * `AnchoredPopover` drag — capture on the container would retarget the
 * derived click and kill the buttons inside), and the RESIZE rides
 * `setPointerCapture` on the handle plus a `createFrameBatcher` per-frame
 * commit (the `EditorHost` docked-panel resize; a per-event setState on a
 * streamed log is the visible drag lag of #315).
 *
 * Skin contract: tokens only (`--dsw-alias-*` / `--dsw-font-*`), the floating
 * layer uses a stronger 2px edge and 6px corners to separate it from the page.
 */
import { type ReactNode, type RefObject } from 'react';
import { type WindowBox } from '../windows/geometry.ts';
export type { WindowBox };
export interface FloatingWindowProps {
    /** Title-bar text (also the dialog's accessible name). */
    title: string;
    /** Close (the button, or Escape). */
    onClose(): void;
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
    onBoxChange?(box: WindowBox): void;
    /** Controlled maximize state; omitted = this component owns it. */
    maximized?: boolean;
    /** Controlled maximize toggle. */
    onMaximizeChange?(maximized: boolean): void;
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
    onBeforeClose?(): boolean | Promise<boolean>;
    /** Close-button accessible name; defaults to the shared "Close" copy. */
    closeLabel?: string;
    /** Stable portal container; moving this node preserves the entire live frame. */
    portalTarget?: HTMLElement;
    /** Native sidebar presentation of this very same frame. */
    docked?: boolean;
    onDock?(): void;
    onFloat?(): void;
    children: ReactNode;
}
/**
 * Render a persistent floating window. The caller owns WHAT is shown (body,
 * toolbar, footer); this component owns the frame, the geometry, the two drag
 * gestures and the dismissal contract (close control + Escape only).
 */
export declare function FloatingWindow(props: FloatingWindowProps): ReactNode;
