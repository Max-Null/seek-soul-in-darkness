import type { CliRunner, ClueDependencyDefinition, ClueFetch, DependencyDistribution, DependencyInstallPlan, DependencyInstallTask, DependencyInstallTaskSummary, DependencySystemInstall, InstallTransport, RuntimeErrorInfo } from './types.ts';
/** Plan lifetime: after this the user must confirm a fresh plan. */
export declare const DEFAULT_PLAN_TTL_MS: number;
/** Whether a string is an exact release version (never a tag or a range). */
export declare function isPinnedVersion(version: string): boolean;
/**
 * Whether a value is ONE plain path segment. Dependency ids, versions, task ids
 * and platform/arch names end up in `$DSH_HOME/tools/...`; a separator, a drive
 * letter/ADS colon, a NUL or the `.`/`..` pseudo-segments must never become a
 * path component (a registry-supplied id may not escape the tools root).
 */
export declare function isSafePathSegment(value: unknown): value is string;
/** Reject a relative/unknown profile home before it is used as an install root. */
export declare function assertAbsoluteHome(home: string): void;
/**
 * Whether `candidate` is strictly inside `root` (runtime re-check for a plan's
 * target/staging directory; absolute paths and `..` escapes fail).
 */
export declare function isPathInside(root: string, candidate: string): boolean;
/** Path of the managed copy for one dependency version. */
export declare function managedTargetDir(home: string, dependencyId: string, version: string): string;
/** Staging directory of exactly one install task, confined under `$HOME/tools`. */
export declare function managedStagingDir(home: string, dependencyId: string, taskId: string): string;
/**
 * Resolve a relative executable path INSIDE a root, refusing absolute paths,
 * drive letters and `..` escapes. A malformed distribution is a programming
 * error in trusted source code, so this throws a plain Error at plan time.
 */
export declare function confinedPath(root: string, relativePath: string): string;
/** The distribution a target can install, if the definition has one. */
export declare function selectDistribution(definition: ClueDependencyDefinition, platform: string, arch: string): DependencyDistribution | undefined;
/** The relative executable path a managed copy of this dependency exposes. */
export declare function managedExecutablePath(definition: ClueDependencyDefinition, platform: string, arch: string): string | undefined;
/** Whether the host target is in the definition's verified support matrix. */
export declare function targetSupported(definition: ClueDependencyDefinition, platform: string, arch: string): boolean;
/** Copy one task so callers can never observe in-place mutation. */
export declare function snapshotTask(task: DependencyInstallTask): DependencyInstallTask;
/** Compact task row for a dependency status. */
export declare function taskSummary(task: DependencyInstallTask): DependencyInstallTaskSummary;
/** Whether an archive entry name would escape the extraction directory. */
export declare function unsafeArchiveName(name: string): boolean;
/**
 * Validate an archive's entry names and types BEFORE any extractor runs. The
 * core cannot trust a system `tar`/`unzip` to confine a hostile archive, so
 * absolute paths, `..` segments, links, devices/FIFOs/sparse entries and
 * encrypted entries are refused here — and every entry is enumerated, so an
 * EOCD/tar header cannot hide an unchecked record.
 */
export declare function validateArchiveEntries(archive: 'zip' | 'tar.gz', data: Uint8Array): void;
/** Default integrity hasher (streaming sha256, lowercase hex). */
export declare function sha256File(path: string): Promise<string>;
/** The install manager seam consumed by the dependency runtime. */
export interface InstallManager {
    plan: (definition: ClueDependencyDefinition, signal?: AbortSignal) => Promise<DependencyInstallPlan>;
    start: (definition: ClueDependencyDefinition, planId: string, signal?: AbortSignal) => Promise<DependencyInstallTask>;
    /** Latest task of one dependency (running or settled). */
    latest: (dependencyId: string) => DependencyInstallTask | undefined;
    /** The latest task per dependency (newest first), not a full history. */
    list: () => readonly DependencyInstallTask[];
    cancel: (dependencyId: string, taskId?: string) => Promise<DependencyInstallTask>;
    /** Abort in-flight transports and forget plans (HMR unmount). */
    dispose: () => void;
}
/** Options of {@link createInstallManager}. */
export interface InstallManagerOptions {
    /** Profile home (`$DSH_HOME`); undefined means installing is unavailable. */
    readonly home: string | undefined;
    readonly platform: NodeJS.Platform;
    readonly arch: string;
    readonly now?: () => number;
    readonly newId?: () => string;
    readonly planTtlMs?: number;
    /** Dependency runtime's transport (tests pass a fake). */
    readonly transport?: InstallTransport;
    /** Integrity verifier (defaults to streaming sha256). */
    readonly hashFile?: (path: string) => Promise<string>;
    /** Probe the just-installed executable at the managed path (cancellable). */
    readonly probeExecutable: (executablePath: string, definition: ClueDependencyDefinition, signal?: AbortSignal) => Promise<{
        readonly version?: string;
        readonly compatible: boolean;
        readonly error?: RuntimeErrorInfo;
    }>;
    /** Detect an unrelated PATH/system copy for the plan's context row. */
    readonly detectSystemInstall: (definition: ClueDependencyDefinition, signal?: AbortSignal) => Promise<DependencySystemInstall | undefined>;
    /** Called after a successful swap so the probe cache is invalidated. */
    readonly onInstalled?: (dependencyId: string) => void;
    /** Recursive removal seam (tests inject failures for cleanup diagnostics). */
    readonly removePath?: (path: string) => Promise<void>;
    /** Non-fatal cleanup diagnostics; defaults to `console.warn`. */
    readonly logger?: (message: string) => void;
}
/**
 * Create the install manager.
 * @param options - home/platform/transport/probe seams.
 */
export declare function createInstallManager(options: InstallManagerOptions): InstallManager;
/** Select the host extractor and its argv for one validated archive. */
export declare function archiveExtractCommand(platform: NodeJS.Platform, archive: 'zip' | 'tar.gz', archivePath: string, destination: string, stripComponents: number, options?: {
    env?: NodeJS.ProcessEnv;
    exists?: (path: string) => boolean;
}): {
    command: string;
    args: string[];
} | undefined;
/** Exact local-only npm argv (never `-g`, never a profile dependency tree). */
export declare function npmInstallArgs(packageName: string, packageVersion: string, directory: string): string[];
/** One launch shape for npm (command + leading argv before the install args). */
export interface NpmLaunch {
    readonly command: string;
    readonly args: readonly string[];
}
/** Options of {@link npmLaunch}. */
export interface NpmLaunchOptions {
    readonly platform?: NodeJS.Platform;
    readonly env?: NodeJS.ProcessEnv;
    readonly nodeExecutable?: string;
    readonly exists?: (path: string) => boolean;
}
/**
 * Resolve how to launch npm on the target platform.
 *
 * Windows cannot `spawn('npm', ...)` with `shell: false`: npm is a `.cmd` shim
 * there. Prefer running the real `npm-cli.js` with the current Node executable
 * (argv-safe, no shell). When the bundled npm layout is not discoverable, fall
 * back to the `npm.cmd` shim, which the production spawn seam wraps in a
 * controlled `cmd.exe /d /s /c` invocation (see `windowsShimCommandLine`).
 */
export declare function npmLaunch(options?: NpmLaunchOptions): NpmLaunch;
/** Default bound of one official-asset download (a stalled server must not hang). */
export declare const DEFAULT_DOWNLOAD_TIMEOUT_MS = 120000;
/** Default hard byte cap of one official-asset download. */
export declare const DEFAULT_DOWNLOAD_MAX_BYTES: number;
/** Options of {@link createNodeInstallTransport}. */
export interface NodeInstallTransportOptions {
    readonly fetch: ClueFetch;
    /** Shared CLI runner (timeout/cancel/env/redaction contract). */
    readonly runner: CliRunner;
    readonly platform?: NodeJS.Platform;
    /** Parent environment used to locate system tools on Windows (defaults to process.env). */
    readonly env?: NodeJS.ProcessEnv;
    /** Node executable used to run npm-cli.js (defaults to process.execPath). */
    readonly nodeExecutable?: string;
    /** npm-cli.js existence probe (tests inject a fake). */
    readonly npmCliExists?: (path: string) => boolean;
    /** Bound of one download; a stalled server answers `timeout`. */
    readonly downloadTimeoutMs?: number;
    /** Hard byte cap of one download (declared content-length or streamed bytes). */
    readonly downloadMaxBytes?: number;
}
/**
 * The production transport: host `fetch` for downloads and the shared CLI
 * runner for `tar`/`unzip`/`npm`. It only moves bytes/builds a tree inside the
 * staging directory it is handed; integrity/atomicity/confirmation stay in the
 * manager above.
 */
export declare function createNodeInstallTransport(options: NodeInstallTransportOptions): InstallTransport;
