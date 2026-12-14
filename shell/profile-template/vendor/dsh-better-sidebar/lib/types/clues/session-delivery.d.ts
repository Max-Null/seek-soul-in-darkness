/** Direct user operations use host admission; they never read or submit composer drafts. */
import type { Context } from '../shared/context-types.ts';
import { ClueError } from './error.ts';
export interface ClueSessionOperation {
    readonly sessionId: string;
    readonly target: 'main' | 'side';
    readonly prompt: string;
    readonly requestId: string;
    readonly signal?: AbortSignal;
}
export interface ClueSessionReceipt {
    readonly sessionId: string;
    readonly accepted: true;
}
/** The host explicitly rejected admission before sending; this intent can be retried. */
export declare class ClueWriterHeldError extends ClueError {
    constructor(meta?: Record<string, string>);
}
/** The side start callback is the already mounted sidechat.start handler. */
export declare function createClueSessionDelivery(ctx: Context, startSide: (payload: {
    sessionId: string;
    question: string;
}) => Promise<{
    childId: string;
}>): (operation: ClueSessionOperation) => Promise<ClueSessionReceipt>;
