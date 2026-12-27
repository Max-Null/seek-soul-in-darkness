import type { ClueRuntime } from '../runtime/types.ts';
import type { ClueCallOptions, CluesService } from '../service.ts';
import type { FeishuDocEditData } from '../sources/feishu/format.ts';
import type { ClueEditDocument, ClueSaveEditInput, ClueSaveEditResult, CluesReadParams } from '../types.ts';
export interface FeishuDraftInsertion {
    readonly afterId: string;
    readonly xml: string;
    readonly count: number;
}
export interface FeishuDraftPlan {
    readonly document: ClueSaveEditInput;
    readonly insertions: readonly FeishuDraftInsertion[];
}
export interface FeishuDraftBridge {
    loadXml: (document: ClueEditDocument, resource: CluesReadParams, call?: ClueCallOptions) => Promise<string>;
    save: (plan: FeishuDraftPlan, baseline: ClueEditDocument, resource: CluesReadParams) => Promise<ClueSaveEditResult>;
}
/** Confirm that a raw detail-full fetch and the editable source model are the same baseline. */
export declare function requireFeishuXmlBaseline(document: ClueEditDocument, xml: string): FeishuDocEditData;
/** Supported additions are id-less top-level text blocks; destruction/reordering is never inferred. */
export declare function planFeishuDraft(baseline: ClueEditDocument, original: string, edited: string): FeishuDraftPlan;
export interface FeishuDraftBridgeOptions {
    readonly clues: Pick<CluesService, 'loadEdit' | 'saveEdit'>;
    readonly getRuntime: () => ClueRuntime;
    readonly resolveWorkspacePath: (workspaceId: string) => string | undefined;
}
/** Uses the existing authenticated/gated source transport; no caller-supplied command/path is accepted. */
export declare function createFeishuDraftBridge(options: FeishuDraftBridgeOptions): FeishuDraftBridge;
