/** Whole-resource discussion. Source replies/reviews stay separate from the body. */
import { type ReactNode } from 'react';
import { type MarkdownPathImages } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { ClueCommentCapabilities, ClueDiscussionPage } from '../../../clues/types.ts';
import { type ClueSelectionActionTarget } from '../SelectionActions.tsx';
export interface ResourceDiscussionProps {
    readonly page?: ClueDiscussionPage;
    readonly capabilities?: ClueCommentCapabilities;
    readonly loading: boolean;
    readonly error?: string;
    readonly readOnly?: boolean;
    readonly pathImages?: MarkdownPathImages;
    readonly showAvatars?: boolean;
    /** Captured resource ownership; only each comment's body enters this surface. */
    readonly selectionTarget?: Pick<ClueSelectionActionTarget, 'workspaceId' | 'sessionId' | 'resource' | 'onInsert'>;
    onLoad(cursor?: string, parentId?: string): void;
    onCreate(body: string, replyToId: string | undefined, requestId: string): Promise<void>;
}
export declare function ResourceDiscussion(props: ResourceDiscussionProps): ReactNode;
