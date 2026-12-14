/** The only host S3 talks to. Enterprise hosts and short links are not guessed. */
export declare const GITHUB_HOST = "github.com";
/** Attribution written into the host descriptors and runtime definitions. */
export declare const GITHUB_PLUGIN_ID = "dsh-better-sidebar";
/** One GitHub resource kind: an issue or a pull request. */
export type GithubKind = 'issue' | 'pull';
/** The built-in source id per kind (S1 reserved ids). */
export declare const GITHUB_SOURCE_IDS: Readonly<Record<GithubKind, string>>;
/** The built-in type id per kind. */
export declare const GITHUB_TYPE_IDS: Readonly<Record<GithubKind, string>>;
/** The dependency id shared by both GitHub sources (one gh executable). */
export declare const GITHUB_DEPENDENCY_ID = "github.gh";
/** The account connection shared by both GitHub sources (gh owns the token). */
export declare const GITHUB_CONNECTION_ID = "github.gh.auth";
/** The fixed content format of both editable GitHub types. */
export declare const GITHUB_FORMAT = "text/markdown";
/** A bounded browse/search page size when the caller names none. */
export declare const GITHUB_DEFAULT_PAGE_LIMIT = 30;
/**
 * The source's own page-size ceiling. A caller asking for more is CLAMPED
 * (one page, never a repository history scan), not silently truncated.
 */
export declare const GITHUB_MAX_PAGE_LIMIT = 100;
/** The state filters the source supports on both kinds. */
export declare const GITHUB_LIST_STATES: readonly ["open", "closed", "all"];
/** One supported state filter. */
export type GithubStateFilter = (typeof GITHUB_LIST_STATES)[number];
/**
 * The largest body the edit carrier offers. A bigger body is still READABLE,
 * but `loadEdit` marks the document read-only instead of offering a save that
 * would drop the tail.
 */
export declare const GITHUB_MAX_EDITABLE_CHARS = 100000;
/** Search results GitHub exposes are capped at 1000 (documented API limit). */
export declare const GITHUB_SEARCH_RESULT_CAP = 1000;
/** Read budget: one GraphQL round trip for one resource. */
export declare const GITHUB_READ_TIMEOUT_MS = 30000;
/** Browse/search budget: a list page is small, so it gets the same bound. */
export declare const GITHUB_LIST_TIMEOUT_MS = 30000;
/** A write may be slower (server-side hooks); it still has a hard bound. */
export declare const GITHUB_WRITE_TIMEOUT_MS = 60000;
/** Read output bound: one issue/PR body plus its metadata. */
export declare const GITHUB_READ_MAX_OUTPUT_BYTES: number;
/** List/search output bound: titles only. */
export declare const GITHUB_LIST_MAX_OUTPUT_BYTES: number;
/** Explicit connect attempt lifetime; the login child is killed after this. */
export declare const GITHUB_AUTH_TIMEOUT_MS: number;
/** How often an explicit device-flow poll may ask for the result (hint to S8). */
export declare const GITHUB_AUTH_POLL_AFTER_MS = 5000;
/** The official device authorization page gh prints during `auth login --web`. */
export declare const GITHUB_DEVICE_URL = "https://github.com/login/device";
/** Explicit `auth status` budget (a human-triggered status read only). */
export declare const GITHUB_AUTH_STATUS_TIMEOUT_MS = 15000;
/** `auth status --json hosts` output bound. */
export declare const GITHUB_AUTH_STATUS_MAX_OUTPUT_BYTES: number;
/** `auth login` output bound (the device code + URL are all we may project). */
export declare const GITHUB_LOGIN_MAX_OUTPUT_BYTES: number;
/** Whether a value names a GitHub resource kind. */
export declare function isGithubKind(value: unknown): value is GithubKind;
/** The source id that owns one kind. */
export declare function sourceIdOfKind(kind: GithubKind): string;
/** The type id that owns one kind. */
export declare function typeIdOfKind(kind: GithubKind): string;
/** The kind a source id addresses, if it is one of the two GitHub sources. */
export declare function kindOfSourceId(sourceId: string): GithubKind | undefined;
/** One `owner/repo` pair, case preserved as the user typed it. */
export interface GithubRepoRef {
    readonly owner: string;
    readonly repo: string;
}
/** One canonical GitHub resource address (the identity half of a locator). */
export interface GithubResource extends GithubRepoRef {
    readonly host: typeof GITHUB_HOST;
    readonly kind: GithubKind;
    readonly number: number;
}
/**
 * A normalized locator: the resource plus an optional readable title.
 * Identity never includes the title (`normalizeGithubLocator` keeps it only as
 * display metadata), and no field may carry a token, account or path.
 */
export interface GithubLocator extends GithubResource {
    readonly title?: string;
}
/** One explicit single-repository browse/search range. */
export interface GithubListScope {
    readonly repo: GithubRepoRef;
    readonly state: GithubStateFilter;
}
