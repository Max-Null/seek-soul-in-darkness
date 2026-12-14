import type { CliResult, ClueRuntime } from '../../runtime/types.ts';
import { type GithubKind, type GithubRepoRef, type GithubResource, type GithubStateFilter } from './ids.ts';
import { type GithubDiscussionQuery, type GithubDiscussionPage, type GithubCommentInput } from './comments.ts';
import type { ClueCheckState, ClueComment, ClueResourceCheck } from '../../types.ts';
/**
 * Build a search query that can only address ONE repository and ONE kind.
 *
 * User text may contain GitHub search qualifiers; `repo:`/`org:`/`user:`
 * could widen the range and `is:`/`state:` could switch the resource kind, so
 * those tokens are dropped before the fixed qualifiers are prepended.
 *
 * @param input - scope, kind and the user's query text.
 */
export declare function githubSearchQuery(input: {
    readonly repo: GithubRepoRef;
    readonly kind: GithubKind;
    readonly state: GithubStateFilter;
    readonly query: string;
}): string;
/** argv of one browse page. */
export declare function listArgs(input: {
    readonly kind: GithubKind;
    readonly repo: GithubRepoRef;
    readonly state: GithubStateFilter;
    readonly limit: number;
    readonly after?: string;
}): string[];
/** argv of one search page. */
export declare function searchArgs(input: {
    readonly kind: GithubKind;
    readonly repo: GithubRepoRef;
    readonly state: GithubStateFilter;
    readonly limit: number;
    readonly query: string;
    readonly after?: string;
}): string[];
/** argv of one live resource read. */
export declare function readArgs(resource: GithubResource): string[];
/** argv of one title/body edit (only the changed fields are present). */
export declare function editArgs(resource: GithubResource, fields: {
    readonly title?: string;
    readonly body?: string;
}): string[];
/** argv of the explicit status check (never run on a timer or a resource op). */
export declare function authStatusArgs(): string[];
/** argv of the explicit web login flow (only started by an explicit connect). */
export declare function loginArgs(): string[];
/** One gh invocation through S2's shared CLI runner. */
export interface GhRunOptions {
    /** Explicit absolute working directory (never the session's implicit cwd). */
    readonly cwd: string;
    readonly timeoutMs: number;
    readonly maxOutputBytes: number;
    readonly stdin?: string;
    readonly signal?: AbortSignal;
}
/**
 * Prepare one gh request before provider admission; only the frozen execution
 * closure runs inside the gate (resolution, environment and cancellation belong to S2).
 */
export declare function runGithubCli(runtime: ClueRuntime, args: readonly string[], options: GhRunOptions): Promise<CliResult>;
/** Parse one non-zero/truncated-aware JSON result; a failure is never `[]`. */
export declare function parseGithubJson(result: CliResult): unknown;
/** One person node exposed by GitHub (assignee/author). */
export interface GithubPerson {
    readonly login: string;
    readonly name?: string;
    readonly url?: string;
}
/** One light-weight browse/search candidate. */
export interface GithubListItem {
    readonly number: number;
    readonly title: string;
    readonly state: string;
    readonly createdAt?: string;
    readonly updatedAt: string;
    readonly closedAt?: string;
    readonly url: string;
    readonly author?: string;
    readonly authorName?: string;
    readonly authorUrl?: string;
    readonly authorAvatarUrl?: string;
    readonly assignees?: readonly GithubPerson[];
    readonly labels?: readonly string[];
    readonly isDraft?: boolean;
    readonly merged?: boolean;
    readonly mergedAt?: string;
    readonly headRefName?: string;
    readonly baseRefName?: string;
    readonly headRepository?: string;
    readonly review?: 'approved' | 'changes-requested' | 'review-required';
    readonly mergeable?: 'mergeable' | 'conflicting' | 'unknown';
    readonly checks?: 'success' | 'failure' | 'pending' | 'expected' | 'error';
}
/** One provider page. */
export interface GithubListPage {
    readonly items: readonly GithubListItem[];
    /** The provider-reported exact total, absent when it did not report one. */
    readonly total?: number;
    /** Provider cursor of the next page; absent when the provider has no more. */
    readonly nextAfter?: string;
    /** The provider's search-index cap was reached (not a normal next page). */
    readonly limited?: boolean;
}
/** One live resource read. */
export interface GithubResourceSnapshot {
    readonly resource: GithubResource;
    readonly title: string;
    readonly body: string;
    readonly state: string;
    readonly stateReason?: string;
    readonly author?: string;
    readonly authorName?: string;
    readonly authorUrl?: string;
    readonly authorAvatarUrl?: string;
    readonly assignees: readonly GithubPerson[];
    readonly url: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly closedAt?: string;
    readonly labels: readonly string[];
    readonly commentsCount?: number;
    readonly commitsCount?: number;
    readonly changedFiles?: number;
    readonly additions?: number;
    readonly deletions?: number;
    readonly headRefName?: string;
    readonly baseRefName?: string;
    readonly headRepository?: string;
    readonly isDraft?: boolean;
    readonly merged?: boolean;
    readonly mergedAt?: string;
    /** Pull request review decision (APPROVED/CHANGES_REQUESTED/REVIEW_REQUIRED). */
    readonly review?: 'approved' | 'changes-requested' | 'review-required';
    /** Pull request mergeability (MERGEABLE/CONFLICTING/UNKNOWN). */
    readonly mergeable?: 'mergeable' | 'conflicting' | 'unknown';
    /** Rollup state of the pull request's status checks. */
    readonly checks?: ClueCheckState;
    /** Individual checks of this read (check runs + legacy status contexts). */
    readonly checkRuns?: readonly ClueResourceCheck[];
    readonly checkCount?: number;
    readonly mergeStatus?: 'ready' | 'blocked' | 'behind' | 'unknown';
    readonly imageRef?: string;
    readonly isArchived: boolean;
    readonly viewerPermission?: string;
    /** Opaque check-before-save baseline (updatedAt + content fingerprint). */
    readonly revision: string;
}
/** One edit request (validation happens in the source operations layer too). */
export interface GithubSaveInput {
    readonly resource: GithubResource;
    readonly title: string;
    readonly body: string;
    /** The revision `loadEdit` handed out; required for the comparison. */
    readonly baseRevision?: string;
}
/** One confirmed save. `revision` is absent when the post-save re-read failed. */
export interface GithubSaveOutcome {
    readonly revision?: string;
    readonly savedAt: string;
    /** The authoritative snapshot already read by the save path (never extra). */
    readonly snapshot?: GithubResourceSnapshot;
}
/** One page request: a browse page or a same-repository search page. */
export interface GithubPageQuery {
    readonly kind: GithubKind;
    readonly repo: GithubRepoRef;
    readonly state: GithubStateFilter;
    readonly limit: number;
    readonly after?: string;
    /** Absent for a browse page; present (non-empty) for a search page. */
    readonly query?: string;
}
/** The provider-facing client shared by both GitHub sources. */
export interface GithubGhClient {
    listPage(query: GithubPageQuery, signal?: AbortSignal): Promise<GithubListPage>;
    readResource(resource: GithubResource, signal?: AbortSignal): Promise<GithubResourceSnapshot>;
    saveEdits(input: GithubSaveInput, signal?: AbortSignal): Promise<GithubSaveOutcome>;
    listComments?(input: GithubDiscussionQuery, signal?: AbortSignal): Promise<GithubDiscussionPage>;
    createComment?(input: GithubCommentInput, signal?: AbortSignal): Promise<ClueComment>;
}
/** Options of {@link createGithubGhClient}. */
export interface GithubGhOptions {
    /** Lazy runtime accessor (S9 installs the runtime after the sources). */
    readonly runtime: () => ClueRuntime;
    readonly now?: () => string;
    /** Explicit absolute working directory for every gh call. */
    readonly cwd?: string;
}
/**
 * Create the provider-facing client.
 * @param options - lazy runtime, clock and the explicit working directory.
 */
export declare function createGithubGhClient(options: GithubGhOptions): GithubGhClient;
