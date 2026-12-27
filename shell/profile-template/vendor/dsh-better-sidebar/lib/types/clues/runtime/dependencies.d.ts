import type { CliRunner, ClueDependencyDefinition, DependencyDistribution, DependencyInstallPlan, DependencyInstallTask, DependencyResolvedFrom, DependencyState, DependencyStatus, InstallTransport, ResolvedDependency } from './types.ts';
/** Default probe-cache lifetime (explicit refresh bypasses it). */
export declare const DEFAULT_PROBE_TTL_MS = 30000;
/** Parse the first semantic version from `--version` output. */
export declare function parseDependencyVersion(output: string): string | undefined;
/** Whether `version` is at least `minimum` (prerelease sorts below its release). */
export declare function versionAtLeast(version: string, minimum: string): boolean;
/** Options of {@link createDependenciesRuntime}. */
export interface DependenciesRuntimeOptions {
    /** Profile/user data home; undefined disables managed installs. */
    readonly home?: string;
    readonly platform?: NodeJS.Platform;
    readonly arch?: string;
    readonly env?: NodeJS.ProcessEnv;
    /** Shared CLI boundary used for every `--version` probe. */
    readonly runProcess: CliRunner;
    readonly now?: () => number;
    readonly newId?: () => string;
    readonly probeTtlMs?: number;
    readonly planTtlMs?: number;
    /** Probe working directory; defaults to the user home (never a session cwd). */
    readonly probeCwd?: string;
    readonly pathExists?: (path: string) => Promise<boolean>;
    /** Distribution transport for installs (tests pass a fake). */
    readonly transport?: InstallTransport;
    readonly hashFile?: (path: string) => Promise<string>;
    readonly manualPaths?: Readonly<Record<string, string>>;
    /** Persist manual overrides when the settings layer provides a store. */
    readonly onManualPathsChanged?: (paths: Readonly<Record<string, string>>) => void;
}
/** The dependency runtime face consumed by `ClueRuntime` and source adapters. */
export interface DependenciesRuntime {
    register: (definition: ClueDependencyDefinition) => () => void;
    getDefinition: (dependencyId: string) => ClueDependencyDefinition | undefined;
    getDefinitions: () => readonly ClueDependencyDefinition[];
    inspect: (dependencyId?: string, options?: {
        readonly refresh?: boolean;
        readonly signal?: AbortSignal;
    }) => Promise<readonly DependencyStatus[]>;
    resolve: (dependencyId: string, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<ResolvedDependency>;
    plan: (dependencyId: string, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<DependencyInstallPlan>;
    start: (input: {
        readonly dependencyId: string;
        readonly planId: string;
    }, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<DependencyInstallTask>;
    tasks: (dependencyId?: string) => readonly DependencyInstallTask[];
    cancel: (dependencyId: string, taskId?: string, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<DependencyInstallTask>;
    setManualPath: (dependencyId: string, path: string) => Promise<DependencyStatus>;
    clearManualPath: (dependencyId: string) => Promise<DependencyStatus>;
    invalidate: (dependencyId?: string) => void;
    dispose: () => void;
}
/**
 * PATH candidate paths for one command on the given target platform.
 *
 * The dialect follows the ARGUMENT platform (never the host): Windows PATH is
 * split on `;` and joined with `win32.join`, POSIX on `:`. Relative PATH entries
 * (`.` or `bin`) are skipped: the resolved executable path must be absolute,
 * and a relative candidate would be re-resolved by spawn against a different
 * working directory than the probe used.
 */
export declare function pathCommandCandidates(command: string, platform: NodeJS.Platform, env: NodeJS.ProcessEnv): string[];
/**
 * Create the dependency runtime.
 * @param options - CLI runner, home/platform facts and test seams.
 */
export declare function createDependenciesRuntime(options: DependenciesRuntimeOptions): DependenciesRuntime;
export type { DependencyDistribution, DependencyResolvedFrom, DependencyState };
