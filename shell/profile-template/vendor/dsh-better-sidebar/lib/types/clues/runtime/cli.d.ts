import type { CliRunner, CliSpawn } from './types.ts';
/** Default per-run budget when a source does not choose one. */
export declare const DEFAULT_CLI_TIMEOUT_MS = 30000;
/** Default per-stream capture cap (exceeding it is explicit in the result). */
export declare const DEFAULT_CLI_MAX_OUTPUT_BYTES: number;
/** Bound of the sanitized stderr projection (diagnostics only). */
export declare const MAX_CLI_STDERR_BYTES: number;
/**
 * Variables a CLI may inherit. Deliberately small: PATH/HOME/temp/locale plus
 * the Windows process basics. Tool-specific config dirs are added by the
 * dependency definition's `envAllowlist` (a name list, never values).
 */
export declare const CLI_ENV_ALLOWLIST: readonly string[];
/** Whether one environment name is safe to hand to a child. */
export declare function isAllowedCliEnvName(name: string): boolean;
/**
 * Build the child environment from the captured parent environment and a
 * request's extra values. Only allowlisted NAMES survive; extra values with an
 * unknown name are dropped silently (they are not needed and could carry a
 * secret by accident).
 */
export declare function buildCliEnv(inherited: NodeJS.ProcessEnv, extra: Readonly<Record<string, string>> | undefined, dependencyAllowlist: readonly string[] | undefined): Record<string, string>;
/**
 * Redact token-shaped values from a diagnostic projection. This is a
 * DEFENSE-IN-DEPTH filter for stderr only: stdout is never logged or shown, and
 * adapters still project their own whitelisted fields.
 */
export declare function redactCliOutput(text: string): string;
/** Options of {@link createCliRunner}. */
export interface CliRunnerOptions {
    /** Injected spawn (production wraps node:child_process). */
    readonly spawn: CliSpawn;
    /** Captured parent environment; tests pass an isolated map. */
    readonly env?: NodeJS.ProcessEnv;
    readonly defaultTimeoutMs?: number;
    readonly defaultMaxOutputBytes?: number;
}
/**
 * Create the process runner.
 * @param options - spawned process seam + captured environment.
 */
export declare function createCliRunner(options: CliRunnerOptions): CliRunner;
/**
 * Build the command line used to run a `.cmd`/`.bat` shim through `cmd.exe`.
 *
 * Node cannot spawn a batch file directly (`shell: false` + CreateProcess), so
 * the production seam wraps it in a CONTROLLED `cmd.exe /d /s /c` invocation.
 * Every token is quoted, and characters cmd would expand/escape (`%`, quotes,
 * line breaks, NUL) are refused instead of being passed through.
 * @param command - absolute `.cmd`/`.bat` path.
 * @param args - argv tokens (never a pre-joined shell string).
 */
export declare function windowsShimCommandLine(command: string, args: readonly string[]): string;
/**
 * Wrap node:child_process.spawn as the injectable seam.
 * @param options - platform override (tests); production uses `process.platform`.
 */
export declare function createNodeSpawn(options?: {
    readonly platform?: NodeJS.Platform;
}): CliSpawn;
