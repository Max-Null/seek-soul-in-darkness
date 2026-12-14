import { ClueError } from '../../types.ts';
import type { JsonValue } from '../../types.ts';
import type { CliResult, ClueRuntime } from '../../runtime/types.ts';
/** Process budget of one ordinary command. */
export declare const LARK_CLI_TIMEOUT_MS = 60000;
/** Device-code polling blocks until the user acts or the CLI gives up. */
export declare const LARK_AUTH_POLL_TIMEOUT_MS = 120000;
/**
 * The plugin runner's stdout capture cap (S2's `maxOutputBytes`), NOT a
 * lark-cli limit: the CLI may print a larger document, but this adapter cannot
 * parse more than this in one capture and must report the boundary explicitly.
 */
export declare const LARK_CLI_MAX_OUTPUT_BYTES: number;
/**
 * Stable machine output: lark-cli's update/skills notices are suppressed so a
 * script consumer gets one JSON envelope. `_notice` is still tolerated when a
 * user-level CLI config forces it on.
 */
export declare const LARK_CLI_ENV: Readonly<Record<string, string>>;
/** One lark-cli invocation through the shared runtime. */
export interface LarkRequest {
    readonly runtime: ClueRuntime;
    readonly args: readonly string[];
    readonly cwd: string;
    readonly signal?: AbortSignal;
    readonly timeoutMs?: number;
    readonly maxOutputBytes?: number;
    readonly stdin?: string;
    /**
     * Accept a bare JSON object as a success payload (no `ok`/`data` envelope).
     * `auth status --json` is documented to emit the status object directly;
     * login/poll are accepted the same way because they belong to the same auth
     * family. Never enable this for resource commands: their success contract is
     * the envelope.
     */
    readonly bareSuccess?: boolean;
}
/** A validated success envelope. */
export interface LarkSuccess {
    /** The `data` object (empty when the command returned none). */
    readonly data: Record<string, JsonValue>;
    /** The whole envelope (for `identity` / `meta` read-only access). */
    readonly envelope: Record<string, JsonValue>;
}
/** The safe, classified projection of one failure envelope. */
export interface LarkFailure {
    /** Upstream error category (`authorization`, `authentication`, …). */
    readonly type: string;
    /** Upstream subtype (`missing_scope`, `token_expired`, …). */
    readonly subtype: string;
    /** Upstream numeric code (diagnostic only; never a success signal). */
    readonly code?: number;
    /** Missing scope names (already filtered to safe tokens). */
    readonly missingScopes: readonly string[];
    /** Opaque console URL from the error, only when it is an https URL. */
    readonly consoleUrl?: string;
    /**
     * Fixed, safe classification derived from the raw error message (never the
     * message itself). lark-cli reports device-flow denial/expiry as
     * `type:"authentication" subtype:"unknown"` with the real code only inside
     * `message`, so the adapter needs one sanitized enum to distinguish them.
     */
    readonly marker?: 'denied' | 'expired' | 'pending' | 'scope' | 'config';
}
/**
 * The terminal `authorization_complete` projection of a device-flow poll.
 *
 * lark-cli 1.0.55 writes this object to stdout with **exit 3** when the user
 * completed the browser flow but the requested scopes were not granted (the
 * stderr stream may be empty). Reading only stderr made `scope-insufficient`
 * unreachable.
 */
export interface LarkCompletion {
    /** Raw `authorization_complete.status` / `warning` (safe token). */
    readonly status: string;
    /** Scopes the CLI reported as not granted (safe tokens). */
    readonly missingScopes: readonly string[];
    /** Opaque console URL from the completion payload, when https. */
    readonly consoleUrl?: string;
}
/** One classified failure kind. */
export type LarkFailureClass = 'config-missing' | 'missing-scope' | 'authorization' | 'permission' | 'not-found' | 'rate-limited' | 'conflict' | 'unsupported' | 'invalid-request' | 'failed';
/** Result of one executed command, parsed but not yet thrown. */
export interface LarkOutcome {
    readonly result: CliResult;
    readonly success?: LarkSuccess;
    readonly failure?: LarkFailure;
    /** Device-flow completion printed to stdout (with a non-zero exit). */
    readonly completion?: LarkCompletion;
}
/**
 * Parse the stderr failure envelope. Returns undefined when stderr is not a
 * failure envelope — the caller then answers a generic (still sanitized)
 * failure instead of pretending success.
 * @param text - the runner's sanitized stderr.
 */
export declare function parseLarkFailure(text: string): LarkFailure | undefined;
/**
 * Classify one sanitized failure into the fixed S4 vocabulary. Order matters:
 * scope/config/permission markers win over the generic authorization family.
 * @param failure - the sanitized failure envelope.
 */
export declare function classifyLarkFailure(failure: LarkFailure): LarkFailureClass;
/**
 * The safe scope/console detail of one failure. Only fixed scope names (already
 * filtered to safe tokens) and an https console URL are interpolated.
 * @param scopes - missing scope names.
 * @param consoleUrl - the CLI-provided developer console URL.
 */
export declare function larkScopeDetail(scopes: readonly string[], consoleUrl?: string): string;
/**
 * Project one failure to a safe clue error.
 * @param failure - sanitized failure envelope.
 * @throws {never} always returns the error.
 */
export declare function larkFailureError(failure: LarkFailure): ClueError;
/**
 * Project one device-flow completion into a typed clue error.
 *
 * Only the fixed status enum and whitelisted scope names/console URL are used;
 * the completion payload's warning text is never projected.
 * @param completion - the sanitized stdout completion.
 */
export declare function larkCompletionError(completion: LarkCompletion): ClueError;
/**
 * Execute one lark-cli invocation and parse both streams.
 *
 * Runner failures (dependency missing/incompatible, timeout, cancellation)
 * propagate unchanged: they are host facts, not CLI envelopes.
 *
 * The auth family is special: on exit 3 lark-cli 1.0.55 may print the device
 * completion object to STDOUT (with an empty/non-envelope stderr). Resource
 * commands still parse failures only from stderr and never accept stdout as a
 * failure signal.
 * @param request - command, cwd and budgets.
 */
export declare function executeLark(request: LarkRequest): Promise<LarkOutcome>;
/**
 * Execute one command and return its success payload, or throw a mapped error.
 * @param request - command, cwd and budgets.
 */
export declare function runLark(request: LarkRequest): Promise<LarkSuccess>;
/**
 * The child-process working directory. The workspace directory is only the
 * CLI process cwd — never the resource scope — with a stable fallback.
 * @param workspacePath - host workspace directory, when known.
 */
export declare function larkWorkingDirectory(workspacePath?: string): string;
/** A non-empty string field of a parsed data object. */
export declare function stringField(data: Record<string, JsonValue>, key: string): string | undefined;
/** A plain object field of a parsed data object. */
export declare function recordField(data: Record<string, JsonValue>, key: string): Record<string, JsonValue> | undefined;
