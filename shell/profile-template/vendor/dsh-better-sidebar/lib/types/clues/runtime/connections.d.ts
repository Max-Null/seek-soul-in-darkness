import type { ClueConnectionDefinition, ConnectionConnectInput, ConnectionInspection, ConnectionStatusProjection } from './types.ts';
/** Default lifetime of one in-flight authorization attempt (device codes expire sooner). */
export declare const DEFAULT_AUTHORIZATION_TTL_MS: number;
/** Host credential resolver seam (per operation, never cached here). */
export type ConnectionCredentialResolver = (ref: string) => Promise<string | undefined>;
/** Options of {@link createConnectionsRuntime}. */
export interface ConnectionsRuntimeOptions {
    /** Explicit status read / no timer. Omitted disables credential resolution. */
    readonly resolveCredential?: ConnectionCredentialResolver;
    readonly now?: () => number;
    readonly newId?: () => string;
    readonly defaultAuthorizationTtlMs?: number;
}
/** The connection runtime face consumed by `ClueRuntime` and source adapters. */
export interface ConnectionsRuntime {
    register: (definition: ClueConnectionDefinition) => () => void;
    getDefinition: (connectionId: string) => ClueConnectionDefinition | undefined;
    getDefinitions: () => readonly ClueConnectionDefinition[];
    status: (connectionId?: string, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<readonly ConnectionStatusProjection[]>;
    connect: (connectionId: string, options?: ConnectionConnectInput) => Promise<ConnectionStatusProjection>;
    poll: (connectionId: string, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<ConnectionStatusProjection>;
    cancel: (connectionId: string, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<ConnectionStatusProjection>;
    report: (connectionId: string, inspection: ConnectionInspection) => void;
    dispose: () => void;
}
/** Validate selections before either the API or an adapter can start a flow. */
export declare function validateConnectionCapabilities(definition: ClueConnectionDefinition | undefined, value: unknown): readonly string[] | undefined;
/**
 * Create the connection runtime.
 * @param options - per-operation credential resolver + clock seams.
 */
export declare function createConnectionsRuntime(options?: ConnectionsRuntimeOptions): ConnectionsRuntime;
