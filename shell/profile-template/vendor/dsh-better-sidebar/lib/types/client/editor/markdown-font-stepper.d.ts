/**
 * Markdown font-size stepper (issue #1153): sits between the path input and
 * the preview/edit controls, shows the active surface's px and steps ±1 inside
 * the 10–32 band. Preview and edit (live included) keep independent sizes in
 * the shared settings store; the component is shared by the host header and
 * the viewer's own header so both render the same control.
 */
import type { ReactNode } from 'react';
import type { SidebarStore } from '../shell/state.ts';
import type { MarkdownFontSurface } from './markdown-font.ts';
export declare function MarkdownFontStepper(props: {
    store: SidebarStore;
    surface: MarkdownFontSurface;
    className?: string | undefined;
}): ReactNode;
