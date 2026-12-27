import type { ReactNode } from 'react';
import type { FormatRendererRegistry } from './format-content.tsx';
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
