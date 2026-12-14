/**
 * Map a failed gh run to S1's fixed error categories (S3).
 *
 * gh has no uniform success envelope: success is exit code 0 plus a parseable
 * business payload, and a failure is a non-zero exit, unparseable output or an
 * unexpected result. This module is the ONLY place that interprets provider
 * failures, and its output never contains raw stdout/stderr, headers, tokens
 * or account data — only a category and a fixed, user-renderable message.
 */
import { ClueError } from '../../types.ts';
import type { CliResult } from '../../runtime/types.ts';
/** One GraphQL error entry (structured fields only). */
export interface GithubGraphqlError {
    readonly type?: string;
    readonly message?: string;
}
/**
 * The structured GraphQL errors of one response, if any.
 * @param payload - a parsed gh response body.
 */
export declare function graphqlErrorsOf(payload: unknown): GithubGraphqlError[];
/**
 * Classify one non-zero gh result.
 *
 * Text matching is used ONLY to choose a category; the stderr text itself is
 * never copied into the returned message or a log line.
 *
 * @param result - the captured process result.
 */
export declare function mapGithubCliFailure(result: CliResult): ClueError;
