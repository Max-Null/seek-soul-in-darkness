import type { ClueConnectionDefinition, ClueRuntime, ConnectionAuthorizationPrompt, ConnectionInspection } from '../../runtime/types.ts';
/** The capability ids the connection can grant (token-level). */
export declare const GITHUB_CONNECTION_CAPABILITIES: readonly ["issues.read", "issues.write", "pulls.read", "pulls.write"];
/** Options of {@link createGithubAuthAdapter}. */
export interface GithubAuthOptions {
    /** Lazy runtime accessor (S9 installs the runtime after the sources). */
    readonly runtime: () => ClueRuntime;
    readonly cwd?: string;
    /** Millisecond clock (S2 session TTLs use the same domain). */
    readonly now?: () => number;
    readonly newId?: () => string;
    /** Prompt/attempt lifetime; the login child is killed after it. */
    readonly promptTtlMs?: number;
    /** The login child's own timeout (defaults to the prompt lifetime). */
    readonly loginTimeoutMs?: number;
}
/** The adapter surface index.ts installs. */
export interface GithubAuthAdapter {
    readonly definition: ClueConnectionDefinition;
    /** Abort every in-flight login and clear adapter state (idempotent). */
    dispose: () => void;
}
/**
 * Project token scopes to capability ids. Fine-grained tokens report no
 * scopes; writes are advertised optimistically and the actual 403 from gh is
 * mapped to permission-denied.
 */
export declare function capabilitiesOfScopes(scopes: string | undefined): string[];
/**
 * Parse `gh auth status --json hosts` into an inspection.
 *
 * @param payload - the parsed JSON payload.
 */
export declare function parseGithubAuthStatus(payload: unknown): ConnectionInspection;
/**
 * Whitelist-project the human fields of gh's login output.
 *
 * gh prints the one-time code and the device URL while the flow runs (its
 * fallback wording is `First copy your one-time code: CODE`; the clipboard
 * variant is `One-time code (CODE)`). This function keeps those two fields
 * (and the fixed instruction/expiry) and drops everything else. The blocked
 * S2 runner is request/response, so the connect prompt uses the official URL
 * and gh's own `--clipboard` copy of the code; this projector is the single
 * place that turns captured output into a prompt when a streaming runner
 * makes it available.
 *
 * @param output - captured stdout/stderr of `gh auth login --web`.
 * @param options - clock/ttl seams (tests).
 */
export declare function projectLoginPrompt(output: string, options?: {
    readonly now?: () => number;
    readonly ttlMs?: number;
}): ConnectionAuthorizationPrompt | undefined;
/**
 * Create the shared GitHub account connection adapter.
 * @param options - lazy runtime, working directory and clock/id seams.
 */
export declare function createGithubAuthAdapter(options: GithubAuthOptions): GithubAuthAdapter;
