import { type Clue, type ClueDiscussionPage, type ClueReadResult } from '../types.ts';
import type { CluesService } from '../service.ts';
export declare const DEFAULT_MAX_DISCUSSION_PAGES = 100;
export declare const DEFAULT_MAX_DISCUSSION_ITEMS = 10000;
export declare const DEFAULT_MAX_DISCUSSION_BYTES: number;
export interface DiscussionCaptureLimits {
    readonly maxDiscussionPages?: number;
    readonly maxDiscussionItems?: number;
    readonly maxDiscussionBytes?: number;
}
/** Source-owned error messages never travel in shared archives. */
export declare function sharedDiscussion(value: ClueDiscussionPage): ClueDiscussionPage;
/**
 * Continues the first read page through comments.list only. Provider transport
 * owns the shared request gate; every continuation keeps this export's signal.
 */
export declare function captureDiscussion(clues: CluesService, clue: Clue, body: ClueReadResult, limits: DiscussionCaptureLimits, signal?: AbortSignal): Promise<ClueDiscussionPage | undefined>;
