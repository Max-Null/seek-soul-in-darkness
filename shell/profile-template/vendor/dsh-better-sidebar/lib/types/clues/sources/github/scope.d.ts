/**
 * Explicit single-repository browse/search ranges and opaque cursors (S3).
 *
 * Every list/search call names exactly one `owner/repo` (plus an open/closed/
 * all filter). An absent scope is a request error, never a silent "search
 * everything": the source must not resolve the current project or sweep the
 * account's repositories.
 *
 * A cursor is an opaque base64url value bound to the source, kind, repository,
 * state and query that produced it. Changing any of them resets pagination —
 * the old cursor is refused instead of continuing into another range, which is
 * what keeps a late page from a previous query out of the new result.
 */
import { type JsonValue } from '../../types.ts';
import { type GithubKind, type GithubListScope, type GithubStateFilter } from './ids.ts';
/** The range a cursor belongs to (also used to detect stale cursors). */
export interface GithubCursorRange {
    readonly sourceId: string;
    readonly kind: GithubKind;
    readonly repo: string;
    readonly state: GithubStateFilter;
    /** The search query, or '' for a plain browse page. */
    readonly query: string;
}
/**
 * Parse one explicit scope value.
 *
 * Accepted forms: `"owner/repo"`, a repository URL, or the object
 * `{ repo: "owner/repo" | repoUrl, state?: "open" | "closed" | "all" }`.
 *
 * @param scope - the raw `clues.list`/`clues.search` scope.
 * @throws {ClueError} `invalid-request` when no explicit repository is named.
 */
export declare function parseGithubScope(scope: JsonValue | undefined): GithubListScope;
/**
 * Bound one requested page size to the source ceiling.
 *
 * The caller's smaller value wins; a larger value is CLAMPED to
 * {@link GITHUB_MAX_PAGE_LIMIT} (the page still continues through
 * `nextCursor`), and a malformed value is a request error.
 *
 * @param limit - requested page size.
 */
export declare function pageLimitOf(limit: number | undefined): number;
/**
 * Encode one opaque cursor. The provider cursor (itself opaque) is nested, so
 * the value carries no readable repository, query or title.
 *
 * @param input - the producing range plus the provider's `endCursor`.
 */
export declare function encodeGithubCursor(input: GithubCursorRange & {
    readonly after: string;
}): string;
/**
 * Decode and validate one cursor against the range that is about to use it.
 *
 * @param cursor - the opaque `nextCursor` from the previous page.
 * @param expected - source/kind/repo/state/query of the CURRENT call.
 * @returns the provider cursor for the next page.
 * @throws {ClueError} `invalid-request` for a corrupt or stale cursor.
 */
export declare function decodeGithubCursor(cursor: string, expected: GithubCursorRange): string;
