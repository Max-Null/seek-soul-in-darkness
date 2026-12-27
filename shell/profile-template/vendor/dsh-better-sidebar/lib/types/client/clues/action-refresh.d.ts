/**
 * Turn-completion refresh for explicitly delivered clue actions.
 *
 * The fixed agent commit route writes through the server-side clue service, so
 * the client's `cluesApi.saveEdit` cache invalidation never runs. The only
 * existing general client completion feed is the session list's `running` bit;
 * this watcher uses it to re-check the durable draft ledger through the
 * existing `clues.drafts.list` route and, once the draft may have been saved,
 * runs the caller's cache invalidation.
 *
 * Deliberately no timers: an extremely fast turn that starts and ends between
 * two list snapshots simply keeps the explicit Refresh fallback. There is no
 * composer access here.
 *
 * The initial draft check is not an optimization: a ready target may already
 * be idle (`running === false`), and a `prepared` draft is NOT evidence that
 * the action was abandoned. It may be queued behind the current turn, so only
 * a terminal draft state may remove a pending entry.
 *
 * A local-file action edits the original file directly and has no draft ledger
 * row to read. Its resource is invalidated exactly once when the target session
 * is observed transitioning from running to idle; it is never invalidated on
 * the initial (idle) observation, because the turn may not have started yet.
 */
import type { Context } from '../../shared/context-types.ts';
/** The part of the client session list this watcher observes. */
export type ClueActionRefreshSessions = Pick<Context['sessions'], 'list'>;
/** One draft receipt as the existing `clues.drafts.list` route reports it. */
export interface ClueActionDraftStatus {
    readonly draftId: string;
    readonly status: string;
}
/** One delivered action the watcher should follow to turn completion. */
export interface ClueActionRefreshRequest<Resource> {
    readonly workspaceId: string;
    readonly sessionId: string;
    readonly target: 'main' | 'side';
    readonly resource: Resource;
}
/** The action-start receipt fields this watcher needs. */
export interface ClueActionRefreshResult {
    readonly deliveryId?: string;
    readonly draft?: {
        readonly draftId: string;
    };
    /** The action edited the original local file directly; there is no draft ledger entry. */
    readonly localFile?: true;
}
/** Dependencies: the existing session list, draft ledger and cache invalidator. */
export interface ClueActionRefreshDeps<Resource> {
    readonly sessions: ClueActionRefreshSessions;
    readonly readDrafts: () => Promise<readonly ClueActionDraftStatus[]>;
    readonly invalidate: (workspaceId: string, resource: Resource) => void;
}
/** One live watcher. */
export interface ClueActionRefreshWatcher<Resource> {
    /** Follow one action; duplicate or over-capacity calls are no-ops. */
    track: (request: ClueActionRefreshRequest<Resource>, result: ClueActionRefreshResult) => void;
    /** Stop observing and make every late route result inert. */
    dispose: () => void;
}
/**
 * Create one activation-scoped completion watcher.
 * @param deps - existing session list feed, draft status read and cache invalidator.
 * @returns the track/dispose face; no timers and no composer access.
 */
export declare function createClueActionRefreshWatcher<Resource>(deps: ClueActionRefreshDeps<Resource>): ClueActionRefreshWatcher<Resource>;
