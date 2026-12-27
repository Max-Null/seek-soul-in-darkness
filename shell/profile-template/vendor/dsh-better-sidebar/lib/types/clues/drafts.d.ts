import type { FeishuDraftBridge } from './drafts/feishu.ts';
import type { ClueCallOptions, CluesService } from './service.ts';
import type { ClueSaveEditResult, CluesReadParams } from './types.ts';
export type ClueDraftState = 'prepared' | 'committing' | 'committed' | 'failed' | 'partial' | 'uncertain';
export interface ClueDraft {
    readonly draftId: string;
    readonly bodyPath: string;
    readonly status: ClueDraftState;
    readonly format: string;
    readonly createdAt: string;
    readonly error?: {
        readonly category: string;
        readonly message: string;
        readonly partial?: true;
    };
    readonly result?: ClueSaveEditResult;
}
export interface ClueDraftManagerOptions {
    readonly clues: Pick<CluesService, 'loadEdit' | 'saveEdit'>;
    /** Plugin user-data root, never the workspace cwd. Missing storage fails closed. */
    readonly root?: string;
    readonly now?: () => string;
    readonly maxDrafts?: number;
    readonly maxBodyBytes?: number;
    readonly maxStorageBytes?: number;
    readonly feishu?: FeishuDraftBridge;
}
export interface ClueDraftManager {
    prepare: (resource: CluesReadParams, call?: ClueCallOptions) => Promise<ClueDraft>;
    commit: (draftId: string) => Promise<ClueDraft>;
    discard: (draftId: string) => Promise<void>;
    list: () => Promise<readonly ClueDraft[]>;
}
export declare const CLUE_DRAFT_LIMITS: {
    readonly drafts: 64;
    readonly bodyBytes: number;
    readonly storageBytes: number;
};
/** One manager per activation. Failed/uncertain files are never evicted to make room. */
export declare function createClueDraftManager(options: ClueDraftManagerOptions): ClueDraftManager;
