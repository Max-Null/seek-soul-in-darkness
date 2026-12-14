/** One business-data change other views can adopt without polling. */
export interface ClueDataChange {
    readonly kind: 'library' | 'auth' | 'resource';
    readonly workspaceId?: string;
    readonly resource?: {
        readonly clueId?: string;
        readonly sourceId?: string;
        readonly typeId?: string;
        readonly locator?: unknown;
    };
}
export type ClueDataChangeListener = (change: ClueDataChange) => void;
/** Observe library-content and auth-boundary changes. Returns the disposer. */
export declare function subscribeClueDataChanges(listener: ClueDataChangeListener): () => void;
/** Publish one change; a broken consumer never blocks the other views. */
export declare function notifyClueDataChange(change: ClueDataChange): void;
/**
 * The one canonical cache key. `sessionId` is part of a resource read's
 * approval/route context, so it stays in the key for every method; builtin UI
 * reads simply share the same `undefined` session and stay hot.
 */
export declare function clueRequestKey(method: string, workspaceId: string | undefined, payload: unknown): string;
/** The read family or exact entries one mutation may have made stale. */
export type ClueReadFilter = string | readonly string[] | ((entry: {
    readonly method: string;
    readonly workspaceId: string | undefined;
    readonly payload: unknown;
}) => boolean);
/** Mutations invalidate reads; a family filter leaves unrelated queries warm. */
export declare function invalidateClueRequests(workspaceId?: string, filter?: ClueReadFilter): void;
/**
 * Auth identity boundary: abort AND immediately reject every attached pending
 * reader, even when the underlying fetcher ignores its abort signal. Ordinary
 * mutations keep the detach/grace behaviour above; only an auth switch makes
 * the old identity's in-flight answer unusable.
 */
export declare function invalidateClueRequestsForAuth(filter?: ClueReadFilter): void;
/** Invalidate one exact retained read (the explicit refresh of one query). */
export declare function invalidateClueRequest(method: string, workspaceId: string | undefined, payload: unknown): void;
/**
 * Synchronously read a COMPLETED cached answer without starting a request.
 * Pending work is not an answer: the caller should attach to the live request
 * instead of waiting on a second copy. A peek counts as a use for LRU order.
 */
export declare function peekClueRequest<T>(method: string, workspaceId: string | undefined, payload: unknown): T | undefined;
/**
 * Share reads across views. A successful answer is retained until invalidated;
 * an abandoned in-flight read is retained for a short switch-back window.
 */
export declare function cachedClueRequest<T>(method: string, workspaceId: string | undefined, payload: unknown, load: (signal: AbortSignal) => Promise<T>, signal?: AbortSignal, options?: {
    force?: boolean;
    coalesceRefresh?: boolean;
}): Promise<T>;
