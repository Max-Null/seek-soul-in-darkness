import type { Context } from '../../shared/context-types.ts';
/**
 * The workspace id of one session from the browser's own workspace list.
 * @param ctx - the client plugin context.
 * @param sessionId - the session whose workspace is wanted.
 * @returns the stable id, or undefined when the list is not ready or the item
 *  carries no id (call {@link resolveWorkspaceIdForSession} for the fallback).
 */
export declare function workspaceIdOfSession(ctx: Context, sessionId: string): string | undefined;
/**
 * Resolve one session's workspace id, asking the host when the browser list
 * does not carry ids.
 * @param ctx - the client plugin context.
 * @param sessionId - the session whose workspace is wanted.
 * @param signal - optional cancellation of the host round trip.
 * @returns the stable workspace id, or undefined when the session has none.
 */
export declare function resolveWorkspaceIdForSession(ctx: Context, sessionId: string, signal?: AbortSignal): Promise<string | undefined>;
/** A current, unambiguous host workspace location and its non-archived members. */
export interface ClueWorkspaceLocation {
    readonly root: string;
    readonly sessionIds: readonly string[];
}
/** Resolve locator identity only from the live workspace catalogue, never a cwd fallback. */
export declare function workspaceLocationOf(ctx: Context, workspaceId: string): ClueWorkspaceLocation | undefined;
/** One workspace the clue surfaces may browse (id + display title). */
export interface ClueWorkspaceChoice {
    readonly workspaceId: string;
    readonly title: string;
}
/**
 * Every workspace the clue surfaces can browse, for explicit switching and for
 * the pack-binding picker. Items without an id are skipped: a binding must
 * address a stable workspace, never a path.
 * @param ctx - the client plugin context.
 */
export declare function listClueWorkspaces(ctx: Context): readonly ClueWorkspaceChoice[];
