/**
 * The two built-in GitHub source registrations (S3).
 *
 * Issues and pull requests share one gh dependency, one account connection and
 * one provider client, but stay separate sources/types: a URL names the kind,
 * and a resource that exists as the other kind is reported as a type mismatch
 * instead of being rewritten.
 *
 * Contract highlights (the S1 operations seam):
 * - every list/search names ONE `owner/repo`; an absent scope is a request
 *   error and a cursor is bound to its range/query, so a late page can never
 *   leak into a new range;
 * - one page per request with a bounded limit; the provider total is passed
 *   through only when reported and `limited` only for the search-index cap;
 * - read is always a live fetch (freshness `live`); the edit document carries
 *   the opaque revision as its baseline; save refuses agent callers, requires
 *   the baseline, and only sends changed title/body fields;
 * - the portable form is exactly the normalized locator (no token, account or
 *   install path).
 */
import { type ClueDiscussionPage, type ClueCommentCreateResult, type ClueOperationContext } from '../../types.ts';
import type { ClueSourceReadInput, ClueSourceRegistration } from '../../service.ts';
import type { GithubGhClient } from './gh.ts';
/** Public source discussion operations (also usable while the parent contract integrates). */
export interface GithubCommentOperations {
    listComments(input: ClueSourceReadInput & {
        cursor?: string;
        limit?: number;
        parentId?: string;
    }, context: ClueOperationContext): Promise<ClueDiscussionPage>;
    createComment(input: ClueSourceReadInput & {
        body: string;
        replyToId?: string;
        requestId: string;
    }, context: ClueOperationContext): Promise<ClueCommentCreateResult>;
}
/** The seams the source operations consume (the client carries the runtime). */
export interface GithubSourceDeps {
    readonly client: GithubGhClient;
    /** Clock for `fetchedAt`/`savedAt` (tests inject a fixed one). */
    readonly now?: () => string;
}
/**
 * Create both GitHub source registrations.
 *
 * The caller installs them through `createCluesService({ builtinSources })`
 * (S9); this function performs no registration itself.
 *
 * @param deps - the provider client and clock seam.
 */
export declare function createGithubSourceRegistrations(deps: GithubSourceDeps): ClueSourceRegistration[];
