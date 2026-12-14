import type { ClueFetch, ClueHttpClient, ClueHttpResult } from './types.ts';
/** Default per-request budget. */
export declare const DEFAULT_HTTP_TIMEOUT_MS = 20000;
/** Default response-body cap (explicit truncation beyond it). */
export declare const DEFAULT_HTTP_MAX_RESPONSE_BYTES: number;
/** Default redirect budget (same-origin only). */
export declare const DEFAULT_HTTP_MAX_REDIRECTS = 3;
/** Options of {@link createHttpClient}. */
export interface HttpClientOptions {
    /** Host fetch (tests inject a fake; production passes globalThis.fetch). */
    readonly fetch: ClueFetch;
    /** Resolve a named host credential for ONE operation (never cached here). */
    readonly resolveCredential?: (ref: string) => Promise<string | undefined>;
    readonly defaultTimeoutMs?: number;
    readonly defaultMaxResponseBytes?: number;
    readonly defaultMaxRedirects?: number;
}
/**
 * Throw the matching fixed category for a failed HTTP status. Adapters call this
 * after checking a provider's own success envelope; it never reads the body.
 */
export declare function requireHttpOk(result: ClueHttpResult): ClueHttpResult;
/**
 * Create the HTTP client.
 * @param options - injected fetch + per-operation credential resolver.
 */
export declare function createHttpClient(options: HttpClientOptions): ClueHttpClient;
