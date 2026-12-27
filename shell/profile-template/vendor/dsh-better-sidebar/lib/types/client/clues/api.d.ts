import type { ClueBinding, ClueBindingTarget, ClueCommentCreateResult, ClueDefaultScopeResult, ClueDiscussionPage, ClueEditDocument, ClueListResult, CluePortableRef, ClueReadResult, ClueSaveEditInput, ClueSaveEditResult, CluesBindingsResult, CluesEnsureParams, CluesEnsureResult, CluesLibraryResult, CluesListParams, ClueSnapshotMeta, ClueSnapshotRecord, ClueSourceDescriptor, CluesPackCreateParams, CluesPackDeleteParams, CluesPackDeleteResult, CluesPackMemberParams, CluesPackMutationResult, CluesPackRenameParams, CluesPacksResult, CluesPinMutationParams, CluesPinsResult, CluesReadParams, CluesResolveParams, CluesResolveResult, CluesSearchParams, CluesSnapshotReadParams, CluesSourcesCatalogResult, ClueTypeDescriptor, Locator } from '../../clues/types.ts';
export { invalidateClueRequest, invalidateClueRequests, peekClueRequest, subscribeClueDataChanges, } from './request-cache.ts';
export type { ClueDataChange, ClueDataChangeListener } from './request-cache.ts';
/** Params that name a clue OR a direct source resource (no workspace). */
export type ClueClientReadInput = {
    readonly clueId: string;
} | {
    readonly sourceId: string;
    readonly typeId: string;
    readonly locator: Locator;
};
/** One `clues.resolve` request (workspace rides separately). */
export interface ClueClientResolveInput {
    readonly sourceId?: string;
    readonly typeId?: string;
    readonly text?: string;
    readonly locator?: Locator;
}
/** One `clues.list` request. */
export interface ClueClientListInput {
    readonly sourceId: string;
    readonly scope?: unknown;
    readonly cursor?: string;
    readonly limit?: number;
}
/** One `clues.search` request. */
export interface ClueClientSearchInput extends ClueClientListInput {
    readonly query: string;
}
/** One `clues.read` / `clues.loadEdit` / `clues.portable` request. */
export type ClueClientResourceInput = ClueClientReadInput & {
    /** Explicit byte offset for a paged read. */
    readonly offset?: number;
    readonly sessionId?: string;
    readonly includeDiscussion?: boolean;
    readonly commentsCursor?: string;
};
/** One `clues.saveEdit` request. */
export type ClueClientSaveInput = ClueClientResourceInput & {
    readonly document: ClueSaveEditInput;
};
/** One `clues.ensure` request. */
export type ClueClientEnsureInput = Omit<CluesEnsureParams, 'workspaceId'>;
/** One pin mutation request. */
export type ClueClientPinInput = Omit<CluesPinMutationParams, 'workspaceId'>;
/** One pack-member mutation request. */
export type ClueClientPackMemberInput = Omit<CluesPackMemberParams, 'workspaceId'>;
/** One pack create request. */
export type ClueClientPackCreateInput = Omit<CluesPackCreateParams, 'workspaceId'>;
/** One pack rename request. */
export type ClueClientPackRenameInput = Omit<CluesPackRenameParams, 'workspaceId'>;
/** One pack delete request. */
export type ClueClientPackDeleteInput = Omit<CluesPackDeleteParams, 'workspaceId'>;
/** One binding mutation request. */
export interface ClueClientBindingInput {
    readonly target: ClueBindingTarget;
    readonly expectedRevision?: number;
}
/** The typed client face of every S1 method. */
export interface CluesClientApi {
    sources: (signal?: AbortSignal) => Promise<CluesSourcesCatalogResult>;
    defaultScope: (workspaceId: string, input: {
        sourceId: string;
    }, signal?: AbortSignal) => Promise<ClueDefaultScopeResult>;
    resolve: (workspaceId: string, input: ClueClientResolveInput, signal?: AbortSignal) => Promise<CluesResolveResult>;
    list: (workspaceId: string, input: ClueClientListInput, signal?: AbortSignal) => Promise<ClueListResult>;
    search: (workspaceId: string, input: ClueClientSearchInput, signal?: AbortSignal) => Promise<ClueListResult>;
    read: (workspaceId: string, input: ClueClientResourceInput, signal?: AbortSignal) => Promise<ClueReadResult>;
    /**
     * Explicit fresh document read: bypasses the activation cache, then retains
     * the fresh answer for later ordinary reads. Send-time content must use this.
     */
    readonly readFresh?: (workspaceId: string, input: ClueClientResourceInput, signal?: AbortSignal) => Promise<ClueReadResult>;
    readonly readRefresh?: (workspaceId: string, input: ClueClientResourceInput, signal?: AbortSignal) => Promise<ClueReadResult>;
    commentsList?: (workspaceId: string, input: ClueClientResourceInput & {
        readonly cursor?: string;
        readonly limit?: number;
        readonly parentId?: string;
    }, signal?: AbortSignal) => Promise<ClueDiscussionPage>;
    commentsCreate?: (workspaceId: string, input: ClueClientResourceInput & {
        readonly body: string;
        readonly replyToId?: string;
        readonly requestId: string;
    }, signal?: AbortSignal) => Promise<ClueCommentCreateResult>;
    loadEdit: (workspaceId: string, input: ClueClientResourceInput, signal?: AbortSignal) => Promise<ClueEditDocument>;
    saveEdit: (workspaceId: string, input: ClueClientSaveInput, signal?: AbortSignal) => Promise<ClueSaveEditResult>;
    portable: (workspaceId: string, input: ClueClientResourceInput, signal?: AbortSignal) => Promise<CluePortableRef>;
    ensure: (workspaceId: string, input: ClueClientEnsureInput, signal?: AbortSignal) => Promise<CluesEnsureResult>;
    clues: (workspaceId: string) => Promise<CluesLibraryResult>;
    pinsList: (workspaceId: string) => Promise<CluesPinsResult>;
    pinsAdd: (workspaceId: string, input: ClueClientPinInput, signal?: AbortSignal) => Promise<CluesPinsResult>;
    pinsRemove: (workspaceId: string, input: ClueClientPinInput, signal?: AbortSignal) => Promise<CluesPinsResult>;
    packsList: (workspaceId: string) => Promise<CluesPacksResult>;
    packsCreate: (workspaceId: string, input: ClueClientPackCreateInput, signal?: AbortSignal) => Promise<CluesPackMutationResult>;
    packsRename: (workspaceId: string, input: ClueClientPackRenameInput, signal?: AbortSignal) => Promise<CluesPackMutationResult>;
    packsAddMember: (workspaceId: string, input: ClueClientPackMemberInput, signal?: AbortSignal) => Promise<CluesPackMutationResult>;
    packsRemoveMember: (workspaceId: string, input: ClueClientPackMemberInput, signal?: AbortSignal) => Promise<CluesPackMutationResult>;
    packsDelete: (workspaceId: string, input: ClueClientPackDeleteInput, signal?: AbortSignal) => Promise<CluesPackDeleteResult>;
    bindingsList: (workspaceId: string) => Promise<CluesBindingsResult>;
    bindingsAdd: (workspaceId: string, input: ClueClientBindingInput, signal?: AbortSignal) => Promise<CluesBindingsResult>;
    bindingsRemove: (workspaceId: string, input: ClueClientBindingInput, signal?: AbortSignal) => Promise<CluesBindingsResult>;
    snapshotsList: (workspaceId: string) => Promise<{
        snapshots: readonly ClueSnapshotMeta[];
    }>;
    snapshotsRead: (workspaceId: string, snapshotId: string) => Promise<ClueSnapshotRecord>;
}
/** A tracked Agent draft reached a terminal write outcome; preserve dirty UI drafts. */
export declare function invalidateClueAgentSave(workspaceId: string, input: ClueClientResourceInput): void;
/** Synchronous peek of one cached document body (no fetch). */
export declare function peekClueRead(workspaceId: string, input: ClueClientResourceInput): ClueReadResult | undefined;
/** Compare stable clue/locator aliases without depending on object key order. */
export declare function isSameClueResource(workspaceId: string, a: ClueClientResourceInput, b: unknown): boolean;
/** Drop this resource's body variants, including offsets, session and discussion controls. */
export declare function invalidateClueRead(workspaceId: string, input: ClueClientResourceInput): void;
/** Synchronous peek of one cached portable projection (no fetch). */
export declare function peekCluePortable(workspaceId: string, input: ClueClientResourceInput): CluePortableRef | undefined;
/** One API and one bounded read cache, shared by native tabs and floating windows. */
export declare const cluesApi: CluesClientApi;
/** Unused-type guards for consumers importing the re-exported vocabulary. */
export type { ClueBinding, CluesListParams, ClueSnapshotRecord, ClueSourceDescriptor, CluesReadParams, CluesResolveParams, CluesSearchParams, CluesSnapshotReadParams, ClueTypeDescriptor, };
