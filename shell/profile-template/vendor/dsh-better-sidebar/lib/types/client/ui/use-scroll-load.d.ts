import type { RefObject } from 'react';
/** Props of {@link useScrollLoad}. */
export interface ScrollLoadOptions {
    /** The scrolling element; also the IntersectionObserver root. */
    scrollRef: RefObject<HTMLElement>;
    /** The end sentinel placed after the last row. */
    sentinelRef: RefObject<HTMLElement>;
    /** Whether the surface is visible. False disconnects every listener. */
    enabled: boolean;
    /** The owner reports another page exists. False stops all loading. */
    hasMore: boolean;
    /** A request is in flight; callbacks are suppressed until it clears. */
    loading: boolean;
    /** Request the next page. The owner must synchronously latch its own guard. */
    onLoad: () => void;
    /**
     * Re-arm key: change it after a page arrives (or the query resets) so the
     * observer is recreated even when `hasMore` stays true.
     */
    version?: string | number;
}
/** Load one more page when the end sentinel becomes visible. */
export declare function useScrollLoad(options: ScrollLoadOptions): void;
