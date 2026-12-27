import type { ReactNode } from 'react';
/** One preview frame; `src` is the route URL of the saved HTML file. */
export interface HtmlPreviewFrameProps {
    /** Absolute (or page-relative) `/sidebar/html/...` URL. */
    src: string;
    title: string;
    className?: string;
    /**
     * Whether the sandbox attribute is applied. Off is the explicit unsafe
     *  escape hatch owned by the editor settings; the changes surface always
     *  sandboxes.
     */
    sandboxed: boolean;
    /** The page base; injected for tests. Defaults to `hostHttpBase()`. */
    baseUrl?: string;
}
/**
 * Render the HTML preview. Browser / unsandboxed desktop: route-src iframe,
 * exactly as before. Sandboxed desktop: fetch the saved document and its local
 * assets from the top frame, then frame an inlined blob. A fetch failure falls
 * back to route-src rather than inventing a new error surface.
 */
export declare function HtmlPreviewFrame(props: HtmlPreviewFrameProps): ReactNode;
