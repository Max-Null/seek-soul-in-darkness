import type { ClueConnectionDefinition, ClueDependencyDefinition, ClueRuntime } from '../../runtime/types.ts';
import type { ClueSourceRegistration } from '../../service.ts';
export * from './connection.ts';
export * from './dependency.ts';
export * from './errors.ts';
export * from './gh.ts';
export * from './ids.ts';
export * from './revision.ts';
export * from './scope.ts';
export * from './sources.ts';
export * from './url.ts';
/** Options of {@link createGithubSources}. */
export interface GithubSourcesOptions {
    /** Lazy accessor for the ONE shared S2 runtime (installed after the sources). */
    readonly runtime: () => ClueRuntime;
    /** Millisecond clock (prompt expiry/ids); defaults to `Date.now`. */
    readonly now?: () => number;
    /** Explicit absolute working directory for every gh call. */
    readonly cwd?: string;
    /** Attempt-id generator (tests). */
    readonly newId?: () => string;
}
/** What S9 registers: sources, definitions and the adapter disposer. */
export interface GithubSourcesInstall {
    readonly registrations: readonly ClueSourceRegistration[];
    readonly dependency: ClueDependencyDefinition;
    readonly connection: ClueConnectionDefinition;
    /** The ids the registrations reference, for settings wiring/assertions. */
    readonly dependencyIds: readonly string[];
    readonly connectionId: string;
    readonly typeIds: readonly string[];
    /** Abort in-flight login attempts and clear adapter state (idempotent). */
    dispose: () => void;
}
/**
 * Build the built-in GitHub sources.
 * @param options - lazy runtime + clock/cwd/id seams.
 */
export declare function createGithubSources(options: GithubSourcesOptions): GithubSourcesInstall;
