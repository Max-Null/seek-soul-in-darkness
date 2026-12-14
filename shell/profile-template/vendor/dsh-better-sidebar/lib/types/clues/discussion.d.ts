import type { ClueComment, ClueDiscussionPage } from './types.ts';
/**
 * Maximum number of comments one COMPLETE captured discussion may carry.
 *
 * A snapshot stores the aggregated multi-page discussion (the source pages
 * remain bounded separately), so this bound covers the whole captured
 * resource rather than one wire page. Share import/export uses the same
 * validator and therefore the same limit.
 */
export declare const MAX_DISCUSSION_PAGE_ITEMS = 10000;
/**
 * Strictly validate one captured discussion page and return a normalized copy.
 *
 * This is the ONE validator shared by the local snapshot store and share
 * import/export: unknown extension keys are dropped, every documented field is
 * copied only when it has the documented type, and a malformed page fails with
 * `invalid-request` instead of reaching the UI/Agent as a partial object.
 *
 * An omitted `body` is accepted only for a `review`, where a status-only
 * summary is meaningful (contract: "empty review body may be omitted"); it is
 * normalized to the empty string so the returned shape always satisfies
 * {@link ClueComment}.
 *
 * @param value - untrusted discussion value (archive JSON or store document).
 * @param source - safe context used in the failure message (never raw input).
 */
export declare function parseClueDiscussion(value: unknown, source?: string): ClueDiscussionPage;
/** Live source pages are smaller than complete captured discussions. */
export declare function normalizeClueComment(value: unknown): ClueComment;
export declare function normalizeClueDiscussion(value: unknown): ClueDiscussionPage;
