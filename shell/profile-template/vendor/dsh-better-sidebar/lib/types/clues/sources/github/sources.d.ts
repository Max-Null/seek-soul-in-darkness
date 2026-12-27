import type { ClueSourceReadInput, ClueSourceRegistration } from '../../service.ts';
import type { ClueCommentCreateResult, ClueDiscussionPage, ClueOperationContext } from '../../types.ts';
import type { GithubGhClient } from './gh.ts';
/** Public source discussion operations (also usable while the parent contract integrates). */
export interface GithubCommentOperations {
    listComments: (input: ClueSourceReadInput & {
        cursor?: string;
        limit?: number;
        parentId?: string;
    }, context: ClueOperationContext) => Promise<ClueDiscussionPage>;
    createComment: (input: ClueSourceReadInput & {
        body: string;
        replyToId?: string;
        requestId: string;
    }, context: ClueOperationContext) => Promise<ClueCommentCreateResult>;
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
