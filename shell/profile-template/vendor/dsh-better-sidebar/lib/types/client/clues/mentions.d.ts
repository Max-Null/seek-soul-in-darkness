import type { ComponentType } from 'react';
import type { ClueSourceDisplayDescriptor } from '../../clues/types.ts';
import type { Context } from '../../shared/context-types.ts';
import type { CluesClientApi } from './api.ts';
/** The host-supported reference chip appearances. */
export type ClueReferenceAppearance = 'session' | 'file' | 'folder';
/** One reference insert outcome of the composer pipeline. */
export interface ClueReferenceInsert {
    readonly source: string;
    readonly ref: string;
    readonly label: string;
    readonly appearance?: ClueReferenceAppearance;
    readonly clipboardText: string;
}
/** A pick settling outcome (subset of the host `PickOutcome`). */
export type CluePickOutcome = {
    readonly insert: ClueReferenceInsert;
} | {
    readonly text: string;
    readonly continue?: boolean;
} | 'handled' | undefined;
/** The host pick-time detect span (`TokenSpan`), mirrored structurally. */
export interface ClueReferenceSpan {
    readonly start: number;
    readonly end: number;
    readonly draftRev: number;
}
/** Outcome of the asynchronous chip insert started by a pick. */
export type ClueMentionsInsertOutcome = 'inserted' | 'stale' | 'failed';
/** One candidate row handed to the composer menu. */
export interface ClueInputCandidate {
    readonly name: string;
    readonly label?: string;
    readonly description?: string;
    readonly icon?: 'file' | 'folder' | 'session' | ComponentType<{
        readonly size?: number;
    }>;
    readonly hint?: string;
    readonly section?: string;
    readonly value?: string;
    readonly drill?: boolean;
}
/** The session projection the host hands to every trigger callback. */
export interface ClueSessionContext {
    readonly sessionId: string;
}
/** One candidate request from the composer. */
export interface ClueCandidateRequest {
    readonly query: string;
    readonly quoted?: boolean;
    readonly position: 'leading' | 'inline';
    readonly drilled: boolean;
    readonly signal: AbortSignal;
}
/** Everything `onPick` needs (the span is host-owned and untouched here). */
export interface ClueInputPick {
    readonly candidate: ClueInputCandidate;
    readonly session: ClueSessionContext;
    readonly position: 'leading' | 'inline';
    readonly via: 'menu' | 'space' | 'enter';
    readonly action: 'pick' | 'drill';
    /** Pick-time detect span; required for the asynchronous unstored-clue insert. */
    readonly span?: ClueReferenceSpan;
}
/** The reference codec contract (clipboard + model serialization). */
export interface ClueReferenceCodec {
    clipboardText: (ref: string) => string;
    serialize: (ref: string, signal: AbortSignal) => Promise<string>;
}
/** One registered trigger source. */
export interface ClueInputTriggerSource {
    readonly trigger: '@';
    readonly name: string;
    readonly order?: number;
    readonly showGroupTitle?: boolean;
    candidates: (session: ClueSessionContext, request: ClueCandidateRequest) => Promise<readonly ClueInputCandidate[]>;
    onPick: (pick: ClueInputPick) => CluePickOutcome;
    openReference?: (session: ClueSessionContext, reference: {
        readonly ref: string;
        readonly appearance?: ClueReferenceAppearance;
    }) => boolean;
    readonly codec?: ClueReferenceCodec;
    warm?: (session: ClueSessionContext) => void;
}
/** The clue face slice the trigger sources consume. */
export interface ClueMentionsFace {
    readonly api: CluesClientApi;
    getSourceDisplays: () => readonly ClueSourceDisplayDescriptor[];
    isSourceEnabled: (sourceId: string) => boolean;
    isSourceMentionEnabled: (sourceId: string) => boolean;
    isPacksMentionEnabled: () => boolean;
}
/**
 * User-visible copy of the `@` sources.
 *
 * S9 owns the `betterSidebar` locale dictionary; this module stays locale-free
 * and exposes the user-visible notices plus every content-mode send error it
 * renders, so the wiring layer can pass localized text. (Model-facing content
 * projections
 * keep stable English metadata labels such as `freshness:`; those are content,
 * not UI copy.) Display metadata is ALREADY ESCAPED (never a raw source value),
 * and token arguments are stable reference tokens minted here — never
 * source-controlled text — so localization cannot accidentally mint or leak a
 * reference.
 */
export type LocalizedText = string | (() => string);
export interface ClueMentionsCopy {
    /**
     * Retired from the menu (rows show the real title alone) but kept so the
     * wiring layer's existing dictionary object stays assignable.
     */
    readonly includeContentSuffix: LocalizedText;
    /** Retired with the content-mode rows (see {@link includeContentSuffix}). */
    readonly clueReferenceDescription: (source: string, type: string) => string;
    /** Retired with the content-mode rows. */
    readonly clueContentDescription: (source: string, type: string) => string;
    /** Retired with the content-mode rows. */
    readonly packContentDescription: (memberCount: number) => string;
    /** Notice when a clue pick could not be inserted (a getter follows the live locale). */
    readonly clueInsertFailed: LocalizedText;
    /** Notice when a pack pick could not be inserted (a getter follows the live locale). */
    readonly packInsertFailed: LocalizedText;
    /**
     * Notice when an asynchronously ensured reference lost its pick-time race
     * (draft edited, editor not plain, session gone): the draft is kept.
     */
    readonly clueInsertStale: LocalizedText;
    /**
     * Wrap one content read failure. `what` names the clue/pack/member (already
     * escaped metadata), `category` is the stable S1 error category and `detail`
     * is a source-owned message or an empty string.
     */
    readonly contentFailure: (what: string, category: string, detail: string) => string;
    /** The content projection exceeded the configured character boundary. */
    readonly contentLimit: (size: number, max: number) => string;
    /** A content-mode reference is malformed or incompatible with its codec. */
    readonly contentReferenceError: (reason: ClueContentReferenceErrorReason) => string;
    /** A referenced clue/pack disappeared before send. */
    readonly contentMissing: (kind: 'clue' | 'pack', token: string) => string;
    /** A pack exceeded the content member boundary. */
    readonly packMemberLimit: (token: string, count: number, max: number) => string;
    /** A pack member disappeared before send; `memberId` is already escaped data. */
    readonly packMemberMissing: (token: string, memberId: string) => string;
    /** A pack member id cannot be represented as a stable token. */
    readonly packMemberNotTokenSafe: (token: string) => string;
    /** A source page would truncate included content. */
    readonly partialRead: (token: string, nextOffset: string | number) => string;
}
/** Why a content-mode reference cannot be encoded or parsed. */
export type ClueContentReferenceErrorReason = 'malformed' | 'unknown-kind' | 'unserializable-id' | 'missing-workspace' | 'invalid-session' | 'empty-workspace' | 'empty-session' | 'kind-mismatch';
/** Options of {@link createClueInputTriggers}. */
export interface CreateClueInputTriggersOptions {
    /** The clue extension face (`ctx.betterSidebar.clues`). */
    readonly face: ClueMentionsFace;
    /**
     * Resolve the composer session's workspace id. The host client workspace
     * service does not expose workspace ids today, so S9 wires the authoritative
     * resolver (session → workspace) here; `undefined` means "not ready".
     */
    readonly resolveWorkspaceId: (session: ClueSessionContext) => string | undefined | Promise<string | undefined>;
    /**
     * Open a reference preview without changing the draft. `false` leaves the
     * gesture to the host (the callback owns the actual preview surface).
     */
    readonly openReference?: (input: {
        readonly kind: 'clue' | 'pack';
        readonly id: string;
        readonly sessionId: string;
    }) => boolean;
    /**
     * Surface a user-visible notice for a refused insert (for example a corrupt
     * stored id). The draft is never modified by this module.
     */
    readonly onNotice?: (message: string) => void;
    /**
     * Apply one already-resolved chip at the PICK-TIME detect span (the async
     * `ensure` tail of a not-yet-stored search hit). The wiring resolves the
     * host composer and returns `'stale'` when the draft revision, the editor
     * phase or the session moved since the pick — the draft must then stay
     * untouched and the user re-types `@`.
     */
    readonly insertReference?: (reference: ClueReferenceInsert, session: ClueSessionContext, span: ClueReferenceSpan) => ClueMentionsInsertOutcome;
    /**
     * Localized user-visible copy. Omitted fields keep the English defaults;
     * callbacks receive escaped display metadata only.
     */
    readonly copy?: Partial<ClueMentionsCopy>;
    /** Maximum characters of one content-mode model projection (default 12000). */
    readonly includeContentMaxChars?: number;
    /** Maximum pack members inlined by one content-mode projection (default 50). */
    readonly includeContentMaxMembers?: number;
    /** Maximum rows returned per source (default 20, hard cap 50, menu-wide bound). */
    readonly limit?: number;
    /** Maximum concurrent source searches (default 4). */
    readonly concurrency?: number;
    /**
     * Trailing debounce before a NON-empty query searches the sources (default
     * 500 ms; 0 disables). One keystroke burst must issue one search round — not
     * one round per keystroke — or superseded rounds saturate the browser's
     * connection pool and delay the query the user actually stopped on. Empty
     * queries (local recent/pins) are always served immediately.
     */
    readonly searchDebounceMs?: number;
    /** Catalogue cache TTL (default 30 s; one entry, bounded). */
    readonly catalogueTtlMs?: number;
    /** Observability hook for isolated source/candidate failures (never logs secrets). */
    readonly onError?: (error: unknown, sourceId?: string) => void;
}
/** The created sources plus their disposer. */
export interface CreatedClueInputTriggers {
    readonly sources: readonly ClueInputTriggerSource[];
    dispose: () => void;
}
/**
 * Create the two `@` sources.
 * @param options - the clue face, workspace resolver and preview callback.
 * @returns the sources plus a disposer that clears the bounded catalogue cache.
 */
export declare function createClueInputTriggers(options: CreateClueInputTriggersOptions): CreatedClueInputTriggers;
/**
 * Register both `@` sources against `ctx.inputTriggers`.
 *
 * The registration follows the Cordis lifecycle: the injected child scope owns
 * the source disposers, so an HMR reload never leaves a duplicate group.
 *
 * @param ctx - client plugin context.
 * @param options - same options as {@link createClueInputTriggers} except the
 *  face (read from `ctx.betterSidebar.clues` unless supplied).
 * @returns a disposer releasing the injection and both sources.
 */
export declare function installClueInputTriggers(ctx: Context, options: Omit<CreateClueInputTriggersOptions, 'face'> & {
    readonly face?: ClueMentionsFace;
}): () => void;
