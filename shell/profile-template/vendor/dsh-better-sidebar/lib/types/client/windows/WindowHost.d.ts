/**
 * The React host of the public window face, mounted exactly ONCE by the
 * plugin's activation (see `client/index.tsx`). It subscribes to the host
 * store's immutable snapshot and renders one {@link FloatingWindow} per open
 * window; the store owns identity/geometry/dirty/navigation, the shell owns
 * the frame and the dismissal contract.
 *
 * Navigation pages are all MOUNTED: covered pages are hidden with CSS rather
 * than unmounted, which is what lets a caller return to a search box,
 * selection or half-typed form exactly as it was left. The React tree is
 * therefore the retention mechanism — no serialized page state, no second
 * state store.
 *
 * Every page's content sits inside its own {@link RenderBoundary}: a crashing
 * third-party renderer blanks ITS page, never the sidebar, the other windows
 * or even the window's own close control (the plugin's per-surface rule).
 */
import { type ReactNode } from 'react';
import { type FormatRendererRegistry } from './format-content.tsx';
import type { WindowHostController } from './types.ts';
/** Props of the single mounted host. */
export interface WindowHostProps {
    host: WindowHostController;
    /** `ctx.betterSidebar.clues` — the S1 format-renderer registry. */
    formats: FormatRendererRegistry;
}
/**
 * Mount the public window host once. Every open window is portaled by
 * {@link FloatingWindow}; this component contributes no page wrapper of its
 * own beyond the per-window frame.
 */
export declare function WindowHost(props: WindowHostProps): ReactNode;
