import type { ClueDraft, ClueDraftManager } from './drafts.ts';
import type { ClueApiContext, CluesReadParams } from './types.ts';
/** Server-owned selection actions. `custom` always requires a caller instruction. */
export declare const CLUE_SELECTION_ACTIONS: readonly ["explain", "rewrite", "continue", "expand", "shorten", "translate", "humanize", "custom"];
export type ClueSelectionAction = typeof CLUE_SELECTION_ACTIONS[number];
export interface ClueActionStartInput {
    readonly workspaceId: string;
    readonly sessionId: string;
    readonly resource: Omit<CluesReadParams, 'workspaceId'>;
    readonly action: ClueSelectionAction;
    readonly target: 'main' | 'side';
    readonly requestId: string;
    readonly selection: string;
    readonly comment?: boolean;
    /** Replaces only the operation instruction, never the resource framing or commit safety. */
    readonly instruction?: string;
    /** User-facing menu label; it distinguishes otherwise identical retry identities. */
    readonly actionLabel?: string;
    /** Build and return the prompt without admitting it to a conversation. */
    readonly prepareOnly?: boolean;
}
export interface ClueActionDelivery {
    readonly workspaceId: string;
    readonly sessionId: string;
    readonly action: ClueSelectionAction;
    readonly target: 'main' | 'side';
    readonly requestId: string;
    readonly resource: CluesReadParams;
    readonly selection: string;
    readonly prompt: string;
    readonly skillPath: string;
    readonly scriptPath?: string;
    readonly draft?: ClueDraft;
    readonly signal?: AbortSignal;
}
export interface ClueActionStartResult {
    readonly action: ClueSelectionAction;
    readonly target: 'main' | 'side';
    readonly draft?: ClueDraft;
    readonly deliveryId?: string;
    /** Present only for `prepareOnly`: the exact prompt a side composer should queue. */
    readonly prompt?: string;
    /** The action edited the original local file directly, with no draft ledger entry. */
    readonly localFile?: true;
}
/** Resolve an editable local-file target; `undefined` keeps the remote draft/commit flow. */
export type ClueLocalFileResolver = (resource: CluesReadParams, context: ClueApiContext) => Promise<string | undefined>;
export interface ClueActionStartDeps {
    readonly drafts: ClueDraftManager;
    /** Directly submit this new action; do not read, clear, append or send an existing composer draft. */
    readonly deliver: (input: ClueActionDelivery) => Promise<{
        readonly deliveryId?: string;
    } | void>;
    /** Read the active listener facts at invocation time, not another instance's environment URL. */
    readonly getCommitUrl: () => string | undefined;
    /** Optional local-file detection. A resolved original path bypasses drafts and commits entirely. */
    readonly resolveLocalFile?: ClueLocalFileResolver;
}
/** Public handler for `clues.actions.start` (registered by the host entry). */
export declare function createClueActionStartHandler(deps: ClueActionStartDeps): (payload: unknown, context: ClueApiContext) => Promise<ClueActionStartResult>;
