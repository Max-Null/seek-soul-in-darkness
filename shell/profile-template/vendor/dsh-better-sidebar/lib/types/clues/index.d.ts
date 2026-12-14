import type { Context } from '../shared/context-types.ts';
import { type ClueSourceRegistration, type CluesService } from './service.ts';
export * from './types.ts';
export * from './resource-info.ts';
export * from './discussion.ts';
export * from './store.ts';
export * from './service.ts';
export * from './local-files.ts';
export * from './api.ts';
export { CLUE_AGENT_READ_ROUTE_PATH, MAX_AGENT_READ_PACK_MEMBERS, MAX_AGENT_READ_SNAPSHOTS, MAX_AGENT_READ_WORKSPACES, boundedWorkspaceScopes, isLoopbackAddress, parseReaderReference, readClueReference, requestedWorkspaceScope, } from './tools.ts';
/** Options of {@link installClues} (tests inject temp roots and ids). */
export interface InstallCluesOptions {
    /** Override the durable store root (defaults to profileHome/better-sidebar-data/clues). */
    readonly root?: string;
    /**
     * Additional CORE-OWNED built-in sources (GitHub/Feishu, supplied by the
     * plugin's own total assembly). They are installed through the reserved-id
     * construction path the same way as `builtin.files`; external plugins can
     * never register a `builtin.*` id through the public service.
     */
    readonly builtinSources?: readonly ClueSourceRegistration[];
    /** Clock injection (tests). */
    readonly now?: () => string;
    /** Stable-id generator injection (tests). */
    readonly newId?: (kind: 'clue' | 'pack' | 'snapshot') => string;
}
/**
 * Wire the clue service into one Cordis mount: durable store, built-in local
 * source, the `clues.*` API handlers, and the `betterSidebarClues` service.
 *
 * Lifecycle: the service is provided on the current fiber; one `ctx.effect`
 * disposer releases the API registrations, the source registration, and the
 * service registries (persisted data is never touched — an HMR reload must
 * keep every stable reference).
 *
 * @param ctx - the plugin context (profile home, workspace registry, logger).
 * @param options - test seams.
 * @returns the live service face (also available as `ctx.get('betterSidebarClues')`).
 */
export declare function installClues(ctx: Context, options?: InstallCluesOptions): CluesService;
/**
 * Host-only Cordis service augmentation.
 *
 * `installClues` publishes the face at runtime with `ctx.provide`, but without
 * this declaration a source plugin that imports `Context` from
 * `@deepseek-ai/cordis` (plus this package's `./clues` types) cannot see
 * `ctx.betterSidebarClues` and falls back to an `any`-typed
 * `ctx.get('betterSidebarClues')`. It lives here, not in `context-types.ts`,
 * because only the host half can depend on the node-backed service.
 */
declare module '@deepseek-ai/cordis' {
    interface Context {
        betterSidebarClues: CluesService;
    }
}
