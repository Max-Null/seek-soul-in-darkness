/**
 * `useScrollLoad`: fetch the next page when the end sentinel approaches.
 *
 * The hook is deliberately caller-driven: it never owns a cursor, a page
 * store or an in-flight latch. It only answers "the reader is near the end
 * and the owner says another page exists" by invoking `onLoad`; the owner's
 * synchronous in-flight guard is the single authority on duplicate requests.
 *
 * Three independent paths keep a list filled:
 * - an IntersectionObserver on the sentinel, rooted at the scroll box;
 * - a scroll listener on that box as the fallback (and the only path where
 *   IntersectionObserver is unavailable);
 * - one short-list fill at effect time, skipped while the box has no layout
 *   (a hidden native-tab body reports `clientHeight === 0`).
 *
 * The effect is torn down when `enabled`/`hasMore` goes false, `loading`
 * changes, or the component unmounts. `version` is the owner's re-arm key: a
 * new page (or a filter reset) bumps it so the observer is recreated and the
 * sentinel is evaluated again.
 */
import { type RefObject } from 'react';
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
