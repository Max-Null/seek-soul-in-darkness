import { CluesStore } from './store.ts';
import type { ClueCommentsListParams, ClueCommentsCreateParams, ClueCommentCreateResult, ClueDiscussionPage } from './types.ts';
import { CLUE_CODEC_SOURCE, PACK_CODEC_SOURCE, type ClueApiContext, type ClueApiHandler, type ClueAsset, type ClueCaller, type ClueCandidate, type ClueEditDocument, type ClueListResult, type ClueDefaultScopeResult, type CluesDefaultScopeParams, type ClueLocatorContext, type ClueOperationContext, type CluesBindingMutationParams, type CluesBindingsResult, type CluesEnsureParams, type CluesEnsureResult, type CluesImportUnresolvedParams, type CluesLibraryResult, type CluesListParams, type CluesPackCreateParams, type CluesPackDeleteParams, type CluesPackDeleteResult, type CluesPackMemberParams, type CluesPackMutationResult, type CluesPackRenameParams, type CluesPacksResult, type CluesPinMutationParams, type CluesPinsResult, type CluesReadParams, type CluesResolveParams, type CluesSearchParams, type CluesSnapshotReadParams, type CluePortableRef, type ClueReadResult, type ClueSaveEditInput, type ClueSaveEditResult, type ClueSnapshotMeta, type ClueSnapshotRecord, type ClueSourceDescriptor, type ClueTypeDescriptor, type JsonValue, type Locator } from './types.ts';
/** What a source's `resolve` receives (workspace identity lives in the context). */
export interface ClueResolveInput {
    readonly text?: string;
    readonly locator?: Locator;
    readonly typeId?: string;
    /**
     * True when the caller named THIS source. Auto resolution gives every source
     * the same input, so a source that does not recognize a foreign locator
     * should answer "no candidate"; an explicit call may report the malformed
     * locator instead of returning an empty list.
     */
    readonly explicit?: boolean;
}
/** What a source's `list`/`search` receives. */
export interface ClueSourceListInput {
    readonly scope?: JsonValue;
    readonly cursor?: string;
    readonly limit?: number;
}
/** What a source's `search` receives. */
export interface ClueSourceSearchInput extends ClueSourceListInput {
    readonly query: string;
}
/** What a source's `read` receives. */
export interface ClueSourceReadInput {
    readonly typeId: string;
    readonly locator: Locator;
    /** Explicit byte offset for pageable content. */
    readonly offset?: number;
}
/** What a source's `saveEdit` receives. */
export interface ClueSourceSaveInput extends ClueSourceReadInput {
    readonly document: ClueSaveEditInput;
}
/**
 * The operations one source implements. Every optional member must be
 * advertised in the descriptor's `capabilities`; the registry refuses to call
 * one that was not declared (and answers `unsupported` when absent).
 */
export interface ClueSourceOperations {
    /** Parse a user-supplied text or an existing locator into canonical candidates. */
    resolve?(input: ClueResolveInput, context: ClueOperationContext): Promise<ClueCandidate | readonly ClueCandidate[] | undefined>;
    list?(input: ClueSourceListInput, context: ClueOperationContext): Promise<ClueListResult>;
    search?(input: ClueSourceSearchInput, context: ClueOperationContext): Promise<ClueListResult>;
    read?(input: ClueSourceReadInput, context: ClueOperationContext): Promise<ClueReadResult>;
    listComments?(input: ClueSourceReadInput & {
        readonly cursor?: string;
        readonly limit?: number;
        readonly parentId?: string;
    }, context: ClueOperationContext): Promise<ClueDiscussionPage>;
    createComment?(input: ClueSourceReadInput & {
        readonly body: string;
        readonly replyToId?: string;
        readonly requestId: string;
    }, context: ClueOperationContext): Promise<ClueCommentCreateResult>;
    loadEdit?(input: ClueSourceReadInput, context: ClueOperationContext): Promise<ClueEditDocument>;
    saveEdit?(input: ClueSourceSaveInput, context: ClueOperationContext): Promise<ClueSaveEditResult>;
    portable?(input: ClueSourceReadInput, context: ClueOperationContext): Promise<CluePortableRef>;
    /** Canonicalize a locator (the source owns resource identity). */
    normalizeLocator?(locator: Locator, context: ClueLocatorContext): Locator;
    /** Stable equality key of one (already normalized) locator. */
    locatorKey?(locator: Locator): string;
}
/** One source registration; the disposer removes exactly this registration. */
export interface ClueSourceRegistration {
    readonly descriptor: ClueSourceDescriptor;
    readonly types: readonly ClueTypeDescriptor[];
    readonly operations?: ClueSourceOperations;
}
/** Caller-supplied context of one service operation. */
export interface ClueCallOptions {
    readonly caller?: ClueCaller;
    readonly signal?: AbortSignal;
    readonly sessionId?: string;
}
/** Options of {@link createCluesService}. */
export interface CluesServiceOptions {
    /** Durable storage; omitted builds one from `root`. */
    readonly store?: CluesStore;
    /** Plugin user-data directory (used when `store` is omitted). */
    readonly root?: string;
    /**
     * The core's built-in sources, registered at construction time. This is the
     * ONLY path for a reserved built-in id (`builtin.files`, …): the public
     * {@link CluesService.registerSource} rejects every reserved id, so a
     * third-party registrant can never claim one before (or instead of) the
     * core's own source.
     */
    readonly builtinSources?: readonly ClueSourceRegistration[];
    /** Resolve the host workspace directory for an id (workspaceRegistry.get). */
    readonly resolveWorkspacePath?: (workspaceId: string) => string | undefined;
    /** Clock injection (tests). */
    readonly now?: () => string;
    /** Stable-id generator injection (tests). */
    readonly newId?: (kind: 'clue' | 'pack' | 'snapshot') => string;
}
/** Snapshot input (S7 owns import policy; S1 owns storage/read). */
export interface ClueSnapshotInput {
    readonly clueId: string;
    readonly format: string;
    readonly data: JsonValue;
    readonly text?: string;
    readonly assets?: readonly ClueAsset[];
    readonly fetchedAt?: string;
    readonly sourceVersion?: string;
    readonly discussion?: ClueDiscussionPage;
    readonly integrity?: 'verified' | 'unknown';
    /** Optional caller-chosen id (import may need one); generated otherwise. */
    readonly snapshotId?: string;
}
/** The host clue service face (published as `betterSidebarClues`). */
export interface CluesService {
    registerSource(registration: ClueSourceRegistration): () => void;
    getSources(): readonly ClueSourceDescriptor[];
    getSource(sourceId: string): ClueSourceDescriptor | undefined;
    getTypes(sourceId?: string): readonly ClueTypeDescriptor[];
    defaultScope(params: CluesDefaultScopeParams, options?: ClueCallOptions): Promise<ClueDefaultScopeResult>;
    resolve(params: CluesResolveParams, options?: ClueCallOptions): Promise<readonly ClueCandidate[]>;
    list(params: CluesListParams, options?: ClueCallOptions): Promise<ClueListResult>;
    search(params: CluesSearchParams, options?: ClueCallOptions): Promise<ClueListResult>;
    read(params: CluesReadParams, options?: ClueCallOptions): Promise<ClueReadResult>;
    commentsList(params: ClueCommentsListParams, options?: ClueCallOptions): Promise<ClueDiscussionPage>;
    commentsCreate(params: ClueCommentsCreateParams, options?: ClueCallOptions): Promise<ClueCommentCreateResult>;
    loadEdit(params: CluesReadParams, options?: ClueCallOptions): Promise<ClueEditDocument>;
    saveEdit(params: CluesReadParams & {
        readonly document: ClueSaveEditInput;
    }, options?: ClueCallOptions): Promise<ClueSaveEditResult>;
    portable(params: CluesReadParams, options?: ClueCallOptions): Promise<CluePortableRef>;
    ensure(params: CluesEnsureParams, options?: ClueCallOptions): Promise<CluesEnsureResult>;
    /**
     * Core-only (S7 import): persist a stable reference whose source is not
     * available here. Not registered as an HTTP API method. Dedupes by
     * sourceId + locator key when a usable locator exists; an existing RESOLVED
     * clue wins (`created: false`), an existing unresolved row is updated in
     * place so its id stays stable.
     */
    importUnresolved(params: CluesImportUnresolvedParams, options?: ClueCallOptions): Promise<CluesEnsureResult>;
    listClues(workspaceId: string): Promise<CluesLibraryResult>;
    listPins(workspaceId: string): Promise<CluesPinsResult>;
    addPin(params: CluesPinMutationParams, options?: ClueCallOptions): Promise<CluesPinsResult>;
    removePin(params: CluesPinMutationParams, options?: ClueCallOptions): Promise<CluesPinsResult>;
    listPacks(workspaceId: string): Promise<CluesPacksResult>;
    createPack(params: CluesPackCreateParams, options?: ClueCallOptions): Promise<CluesPackMutationResult>;
    renamePack(params: CluesPackRenameParams, options?: ClueCallOptions): Promise<CluesPackMutationResult>;
    addPackMember(params: CluesPackMemberParams, options?: ClueCallOptions): Promise<CluesPackMutationResult>;
    removePackMember(params: CluesPackMemberParams, options?: ClueCallOptions): Promise<CluesPackMutationResult>;
    deletePack(params: CluesPackDeleteParams, options?: ClueCallOptions): Promise<CluesPackDeleteResult>;
    listBindings(workspaceId: string): Promise<CluesBindingsResult>;
    addBinding(params: CluesBindingMutationParams, options?: ClueCallOptions): Promise<CluesBindingsResult>;
    removeBinding(params: CluesBindingMutationParams, options?: ClueCallOptions): Promise<CluesBindingsResult>;
    putSnapshot(workspaceId: string, input: ClueSnapshotInput): Promise<ClueSnapshotMeta>;
    readSnapshot(params: CluesSnapshotReadParams): Promise<ClueSnapshotRecord>;
    listSnapshots(workspaceId: string): Promise<readonly ClueSnapshotMeta[]>;
    registerApi(name: string, handler: ClueApiHandler): () => void;
    hasApi(name: string): boolean;
    invokeApi(name: string, payload: unknown, context?: ClueApiContext): Promise<unknown>;
    /** Release every registration. Persisted data is untouched (HMR-safe). */
    dispose(): void;
    /** Public identity constants clients/other specs need (never duplicated). */
    readonly codecs: {
        readonly clues: typeof CLUE_CODEC_SOURCE;
        readonly packs: typeof PACK_CODEC_SOURCE;
    };
    /** Built-in identity list, mirroring {@link BUILTIN_SOURCE_IDS}. */
    readonly builtinSourceIds: readonly string[];
}
/** Stable, order-independent JSON text used as the default locator key. */
export declare function stableLocatorKey(value: JsonValue): string;
/**
 * Create one clue service instance. One instance per plugin mount: its
 * registries die with {@link CluesService.dispose}, which is what the
 * `ctx.effect` in `installClues` hooks into.
 * @param options - storage, workspace-path resolver and test seams.
 */
export declare function createCluesService(options?: CluesServiceOptions): CluesService;
