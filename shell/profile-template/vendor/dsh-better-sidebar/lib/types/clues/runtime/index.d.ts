import type { Context } from '../../shared/context-types.ts';
import type { CluesService } from '../service.ts';
import type { ClueFetch, ClueRuntime, InstallTransport } from './types.ts';
export { CLUES_RUNTIME_API_METHODS, registerCluesRuntimeApi } from './api.ts';
export { createCliRunner, createNodeSpawn } from './cli.ts';
export { type ConnectionsRuntime, createConnectionsRuntime } from './connections.ts';
export { createDependenciesRuntime, type DependenciesRuntime, parseDependencyVersion, pathCommandCandidates, versionAtLeast, } from './dependencies.ts';
export { createHttpClient, requireHttpOk } from './http.ts';
export { archiveExtractCommand, confinedPath, createInstallManager, createNodeInstallTransport, type InstallManager, managedTargetDir, npmInstallArgs, selectDistribution, sha256File, } from './install.ts';
export { createMcpBridge, type McpBridgeOptions } from './mcp.ts';
export * from './types.ts';
/** Options of {@link installCluesRuntime}. Every seam is injectable for tests. */
export interface InstallCluesRuntimeOptions {
    /** Profile home (`$DSH_HOME`); defaults to `ctx.profileContext.home`. */
    readonly home?: string;
    readonly platform?: NodeJS.Platform;
    readonly arch?: string;
    readonly env?: NodeJS.ProcessEnv;
    /** Probe working directory; never a session/workspace cwd. */
    readonly probeCwd?: string;
    /** Explicit CLI path overrides (persistence belongs to the settings layer). */
    readonly manualPaths?: Readonly<Record<string, string>>;
    readonly onManualPathsChanged?: (paths: Readonly<Record<string, string>>) => void;
    /** Host spawn used by CLI + default install transport. */
    readonly spawn?: import('./types.ts').CliSpawn;
    /** Host fetch used by HTTP + default install transport. */
    readonly fetch?: ClueFetch;
    /** Distribution transport override (tests / provider-specific extractors). */
    readonly transport?: InstallTransport;
    readonly hashFile?: (path: string) => Promise<string>;
    readonly credentials?: import('../../shared/context-types.ts').SidebarCredentialProvider;
    readonly tools?: import('../../shared/context-types.ts').SidebarToolsService;
    readonly agents?: import('../../shared/context-types.ts').SidebarAgentsService;
    readonly now?: () => number;
    readonly newId?: () => string;
    readonly probeTtlMs?: number;
    readonly planTtlMs?: number;
}
/**
 * Install the S2 runtime and register its API methods.
 * @param ctx - the plugin context (profile home + optional host services).
 * @param clues - the S1 clue service whose API seam receives the handlers.
 * @param options - test/provider seams.
 * @returns the live runtime (shared by every source plugin).
 */
export declare function installCluesRuntime(ctx: Context, clues: CluesService, options?: InstallCluesRuntimeOptions): ClueRuntime;
