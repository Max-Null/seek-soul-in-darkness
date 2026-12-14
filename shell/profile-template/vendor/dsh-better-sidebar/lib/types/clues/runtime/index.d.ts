import type { Context } from '../../shared/context-types.ts';
import type { ClueFetch, ClueRuntime, InstallTransport } from './types.ts';
import type { CluesService } from '../service.ts';
export * from './types.ts';
export { createCliRunner, createNodeSpawn } from './cli.ts';
export { createDependenciesRuntime, parseDependencyVersion, pathCommandCandidates, versionAtLeast, type DependenciesRuntime, } from './dependencies.ts';
export { createConnectionsRuntime, type ConnectionsRuntime } from './connections.ts';
export { createHttpClient, requireHttpOk } from './http.ts';
export { createMcpBridge, type McpBridgeOptions } from './mcp.ts';
export { archiveExtractCommand, confinedPath, createInstallManager, createNodeInstallTransport, managedTargetDir, npmInstallArgs, selectDistribution, sha256File, type InstallManager, } from './install.ts';
export { CLUES_RUNTIME_API_METHODS, registerCluesRuntimeApi } from './api.ts';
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
