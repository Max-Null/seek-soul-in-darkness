import type { ConnectionStatusProjection, DependencyInstallPlan, DependencyInstallTask, DependencyStatus } from '../../clues/runtime/types.ts';
/** One dependency inspection request (both fields optional). */
export interface DependencyInspectInput {
    readonly dependencyId?: string;
    /** Bypass S2's probe cache (the explicit "recheck" action). */
    readonly refresh?: boolean;
}
/** The typed dependency/connection face consumed by the settings UI. */
export interface ClueRuntimeApi {
    /** `clues.dependencies.inspect` — probe (explicit request only; no timer). */
    dependenciesInspect: (input?: DependencyInspectInput, signal?: AbortSignal) => Promise<readonly DependencyStatus[]>;
    /** `clues.dependencies.plan` — build an expiring install plan (never starts work). */
    dependenciesPlan: (dependencyId: string, signal?: AbortSignal) => Promise<DependencyInstallPlan>;
    /** `clues.dependencies.start` — start the confirmed plan (human caller only). */
    dependenciesStart: (dependencyId: string, planId: string, signal?: AbortSignal) => Promise<DependencyInstallTask>;
    /** `clues.dependencies.status` — latest task per dependency. */
    dependenciesStatus: (dependencyId?: string, signal?: AbortSignal) => Promise<readonly DependencyInstallTask[]>;
    /** `clues.dependencies.cancel` — cancel the running install task. */
    dependenciesCancel: (dependencyId: string, taskId?: string, signal?: AbortSignal) => Promise<DependencyInstallTask>;
    /** `clues.dependencies.setPath` — explicit executable override (highest precedence). */
    dependenciesSetPath: (dependencyId: string, path: string, signal?: AbortSignal) => Promise<DependencyStatus>;
    /** `clues.dependencies.clearPath` — drop the override and re-resolve. */
    dependenciesClearPath: (dependencyId: string, signal?: AbortSignal) => Promise<DependencyStatus>;
    /** `clues.connections.status` — explicit observation read (never a timer). */
    connectionsStatus: (connectionId?: string, signal?: AbortSignal, refresh?: boolean) => Promise<readonly ConnectionStatusProjection[]>;
    /** `clues.connections.connect` — explicit user authorization action. */
    connectionsConnect: (connectionId: string, signal?: AbortSignal, capabilities?: readonly string[]) => Promise<ConnectionStatusProjection>;
    /**
     * `clues.connections.poll` — one device-code check. The runtime never
     * schedules it; the settings page repeats this same call while the attempt
     * it started is authorizing (see SourceConfigPage's auto-check).
     */
    connectionsPoll: (connectionId: string, signal?: AbortSignal) => Promise<ConnectionStatusProjection>;
    /** `clues.connections.cancel` — abandon the attempt, keep existing login state. */
    connectionsCancel: (connectionId: string, signal?: AbortSignal) => Promise<ConnectionStatusProjection>;
}
/**
 * Public observation hook for the runtime-state bus: a status published by
 * another view can be the first place an account/capability change is seen.
 */
export declare function observeClueConnectionStatuses(connections: readonly ConnectionStatusProjection[]): boolean;
/** Synchronous peek of one cached dependency inspection (no probe). */
export declare function peekClueDependencies(dependencyId?: string): readonly DependencyStatus[] | undefined;
/** Synchronous peek of one cached connection observation (no probe). */
export declare function peekClueConnections(connectionId?: string): readonly ConnectionStatusProjection[] | undefined;
/** The single instance shares read freshness through the bounded clue cache. */
export declare const clueRuntimeApi: ClueRuntimeApi;
