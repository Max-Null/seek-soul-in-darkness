/** One viewport rectangle. */
export interface ViewportSize {
    readonly width: number;
    readonly height: number;
}
/** One window box in viewport coordinates. */
export interface WindowBox {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
}
/** A plain width/height pair (initial/minimum size). */
export interface WindowSize {
    readonly width: number;
    readonly height: number;
}
/**
 * The public content size presets. They are DEFAULTS, never absolute: every
 * one is clamped by the live viewport and the safe margin below.
 */
export type WindowSizePreset = 'collection' | 'document' | 'compact';
/** The default target size of each preset. */
export declare const WINDOW_SIZE_PRESETS: Record<WindowSizePreset, WindowSize>;
/** Free space kept between a window and the viewport edge. */
export declare const WINDOW_VIEWPORT_MARGIN = 8;
/** The resize floor (the same one the old floating window used). */
export declare const WINDOW_MIN_WIDTH = 320;
export declare const WINDOW_MIN_HEIGHT = 240;
/** Clamp one number into `[min, max]` (max first, so an inverted range is safe). */
export declare function clampNumber(value: number, min: number, max: number): number;
/**
 * Clamp one axis of a window's origin: keep the whole window on screen when
 * it fits, otherwise keep {@link KEEP_ON_SCREEN}px of it reachable.
 */
export declare function clampWindowOrigin(start: number, size: number, viewport: number, minStart?: number): number;
/**
 * The target box of one preset in the current viewport.
 *
 * Narrow viewports (phones and portrait tablets, the repo's `< 768px`
 * breakpoint) switch to the near-fullscreen form: the content scrolls and the
 * title bar stays reachable. Everything else gets the preset size, clamped.
 */
export declare function resolveWindowSize(preset: WindowSizePreset, viewport: ViewportSize, min?: WindowSize): WindowSize;
/**
 * Place one already-resolved size: below-right of `anchor` when given,
 * otherwise centred, then clamped into the viewport.
 */
export declare function placeWindowBox(options: {
    size: WindowSize;
    viewport: ViewportSize;
    anchor?: HTMLElement | null;
    min?: WindowSize;
    /** Lowest allowed top edge (the shell's native window-control band raises it). */
    topFloor?: number;
}): WindowBox;
/**
 * The initial box of one window: centred by default, below-right of `anchor`
 * when the caller passed one, always clamped into the viewport.
 */
export declare function initialWindowBox(options: {
    preset: WindowSizePreset;
    viewport: ViewportSize;
    anchor?: HTMLElement | null;
    min?: WindowSize;
    topFloor?: number;
}): WindowBox;
/** Clamp one box into the viewport (size first, then origin). */
export declare function clampWindowBox(box: WindowBox, viewport: ViewportSize, min?: WindowSize, topFloor?: number): WindowBox;
/**
 * Resize one box from its own right/bottom edge with the ORIGIN FIXED: a
 * reader dragging the corner must not see the window slide left/up when the
 * growing edge reaches the viewport boundary — the size caps in place.
 * {@link clampWindowBox} is for placement changes (drag, restore, viewport
 * re-clamp), where moving the box IS the point.
 */
export declare function resizeWindowFromEdge(box: WindowBox, size: WindowSize, viewport: ViewportSize, min?: WindowSize): WindowBox;
/** The full-viewport box a maximized window occupies. */
export declare function maximizedWindowBox(viewport: ViewportSize, topFloor?: number): WindowBox;
/**
 * Resize one box to a preset while keeping its centre: an explicit size
 * change (a `size` field on `update`) must not teleport the window to the
 * corner the reader has been avoiding.
 */
export declare function resizeWindowBox(box: WindowBox, preset: WindowSizePreset, viewport: ViewportSize, min?: WindowSize): WindowBox;
