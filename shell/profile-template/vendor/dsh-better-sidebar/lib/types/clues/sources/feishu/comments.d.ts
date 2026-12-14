/** Bounded whole-document discussions and native task replies through fixed CLI APIs. */
import { type ClueCommentCreateResult, type ClueDiscussionPage, type ClueOperationContext } from '../../types.ts';
import type { ClueSourceReadInput } from '../../service.ts';
import type { ClueRuntime } from '../../runtime/types.ts';
export type CommentListInput = ClueSourceReadInput & {
    cursor?: string;
    limit?: number;
    parentId?: string;
};
export type CommentCreateInput = ClueSourceReadInput & {
    body: string;
    replyToId?: string;
    requestId: string;
};
export interface FeishuCommentOperations {
    listComments(input: CommentListInput, context: ClueOperationContext): Promise<ClueDiscussionPage>;
    createComment(input: CommentCreateInput, context: ClueOperationContext): Promise<ClueCommentCreateResult>;
}
export declare function createFeishuTaskCommentOperations(getRuntime: () => ClueRuntime): FeishuCommentOperations;
/** Wiki resolution belongs to the owning docs adapter, keeping its token/type validation authoritative. */
export declare function createFeishuDocCommentOperations(getRuntime: () => ClueRuntime, documentToken: (input: ClueSourceReadInput, context: ClueOperationContext) => Promise<string>): FeishuCommentOperations;
