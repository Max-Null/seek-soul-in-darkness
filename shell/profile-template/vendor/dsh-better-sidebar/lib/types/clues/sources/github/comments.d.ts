/** Whole-resource GitHub discussion: a single timeline cursor includes PR reviews. */
import { type ClueComment } from '../../types.ts';
import type { GithubResource } from './ids.ts';
export interface GithubDiscussionQuery {
    readonly resource: GithubResource;
    readonly limit: number;
    readonly after?: string;
}
export interface GithubDiscussionPage {
    readonly items: readonly ClueComment[];
    readonly nextAfter?: string;
    readonly total?: number;
}
export interface GithubCommentInput {
    readonly resource: GithubResource;
    readonly body: string;
    readonly replyToId?: string;
}
/** Both kinds return one connection in provider order; reviews are never paged separately. */
export declare function githubCommentsArgs(input: GithubDiscussionQuery): string[];
export declare function githubCommentOf(value: unknown, rest?: boolean): ClueComment;
export declare function githubDiscussionOf(data: unknown, resource: GithubResource): GithubDiscussionPage;
export declare function githubReplyParentArgs(resource: GithubResource, id: string): string[];
/** Native issue/PR discussion comments have no reply verb; quote a server-verified parent. */
export declare function githubQuotedReply(data: unknown, input: GithubCommentInput): string;
export declare function requireGithubCommentBody(body: string): void;
/** Bind discussion cursors to the exact resource, independent of body/list pagination. */
export declare function githubDiscussionCursor(resource: GithubResource, after?: string): string | undefined;
export declare function githubDiscussionAfter(resource: GithubResource, cursor?: string): string | undefined;
