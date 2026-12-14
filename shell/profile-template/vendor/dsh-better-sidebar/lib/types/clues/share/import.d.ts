import { type CluesService } from '../service.ts';
import { type Locator } from '../types.ts';
import { type CluepackIssue, type CluepackMode } from './manifest.ts';
import { type ZipReadLimits } from './zip.ts';
/** Everything the importer needs from the host (tests inject the registry). */
export interface ClueShareImportDeps {
    readonly clues: CluesService;
    /** ZIP resource limits for the untrusted archive. */
    readonly zipLimits?: Partial<ZipReadLimits>;
}
/**
 * One explicit receiver-side remap of a package clue.
 *
 * Spec §3: an external absolute path (or a reference whose receiver connection
 * is ambiguous) is never opened automatically; the user chooses a local
 * address. `clueKey` comes from {@link ClueShareImportPreview.items}, so the
 * choice survives JSON/HTTP.
 */
export interface ClueShareLocatorRemap {
    /** Package clue key (`clue-1`), from the import preview. */
    readonly clueKey: string;
    /** Receiving-side locator to use instead of the archived one. */
    readonly locator: Locator;
    /**
     * Optional receiver connection selected by the user. When present it must
     * match the installed source's advertised `connectionId`; a same-named
     * connection on another account is never assumed to be the same. S1 exposes
     * at most one active descriptor per source id, so a choice for a connection
     * this mount does not expose stays unresolved with a readable reason rather
     * than silently using the wrong account (a true multi-connection switch
     * belongs to S1's registry seam, outside S7's write scope).
     */
    readonly connectionId?: string;
}
/** Validate + copy a JSON-safe remap list from an API/route payload. */
export declare function parseClueShareRemap(value: unknown): ClueShareLocatorRemap[] | undefined;
/** Caller input of one preview/import. */
export interface ClueShareImportParams {
    readonly workspaceId: string;
    /** Raw `.cluepack` bytes. */
    readonly bytes: Uint8Array;
    /** Cancels before the next write; already-parsed archives are not committed. */
    readonly signal?: AbortSignal;
    /** Per-clue progress (UI feedback). */
    readonly onProgress?: (progress: ClueShareImportProgress) => void;
    /**
     * JSON-safe receiver-side locator choices (API/raw-route seam). An entry
     * keyed by package clue key wins over the archived address, which is what
     * makes an external absolute path or an ambiguous connection explicitly
     * remappable by the user.
     */
    readonly remap?: readonly ClueShareLocatorRemap[];
    /**
     * Programmatic receiver-side locator remapping. A portable locator may name
     * the SENDER's workspace id or an absolute path from the sender's machine;
     * only a receiving-side choice can turn that into a local address. Return a
     * locator to import live, or `undefined` to keep the row unresolved with a
     * clear reason. The default remaps `builtin.files` workspace-relative
     * locators to `workspaceId` and refuses external absolute paths.
     */
    readonly remapLocator?: (input: {
        readonly sourceId: string;
        readonly typeId: string;
        readonly locator: Locator;
        readonly workspaceId: string;
    }) => Locator | undefined;
}
/** One progress notification of an import. */
export interface ClueShareImportProgress {
    readonly phase: 'validate' | 'clue' | 'snapshot' | 'pack' | 'done';
    readonly completed: number;
    readonly total: number;
    readonly key?: string;
    readonly status?: 'ok' | 'issue';
    readonly reason?: string;
}
/** One source requirement shown by the import confirmation screen. */
export interface ClueShareImportSourcePreview {
    readonly key: string;
    readonly sourceId: string;
    readonly name?: string;
    /** Whether this machine has a source with that id. */
    readonly installed: boolean;
    /** The installed source's active connection id, when it advertises one. */
    readonly connectionId?: string;
    /** Type ids the archive needs that the installed source does not offer. */
    readonly missingTypeIds: readonly string[];
}
/** One clue as the import confirmation screen shows it. */
export interface ClueShareImportItemPreview {
    readonly key: string;
    readonly title: string;
    readonly sourceId: string;
    readonly typeId: string;
    readonly portable: boolean;
    /**
     * The archived credential-free locator, including an explicitly
     * non-portable hint (for the receiver's remap UI). It is never opened by the
     * preview; the receiver must choose a local address explicitly.
     */
    readonly locator?: Locator;
    readonly snapshot: boolean;
    /** Real acquisition time shown next to "imported snapshot" (spec §5). */
    readonly snapshotFetchedAt?: string;
    /**
     * True when this import is expected to keep the row unresolved. Best-effort:
     * the preview compares the archived locator with the local library without
     * calling the source, so a source-specific `normalizeLocator` that accepts a
     * differently-shaped address is only confirmed by the actual commit.
     */
    readonly willBeUnresolved: boolean;
    /** Why this row is expected to stay unresolved (never a raw source error). */
    readonly unresolvedReason?: string;
}
/** Result of `previewImport` (no side effects). */
export interface ClueShareImportPreview {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly exportedAt: string;
    /** Pack names in archive order (the UI shows them in the confirmation). */
    readonly packNames: readonly string[];
    readonly packs: readonly {
        readonly key: string;
        readonly name: string;
        readonly members: number;
        readonly snapshotMembers: number;
    }[];
    readonly items: readonly ClueShareImportItemPreview[];
    readonly sources: readonly ClueShareImportSourcePreview[];
    /** Source ids this machine cannot resolve at all. */
    readonly missingSources: readonly string[];
    readonly snapshotCount: number;
    /** Clues that will be persisted as unresolved. */
    readonly unresolvedCount: number;
    /** Issues recorded by the exporter (the shared pack itself is incomplete). */
    readonly issues: readonly CluepackIssue[];
    readonly warnings: readonly string[];
}
/** One clue committed by `importPack`. */
export interface ClueShareImportedClue {
    readonly clueKey: string;
    readonly clueId: string;
    readonly title: string;
    readonly created: boolean;
    readonly unresolved: boolean;
    readonly snapshotId?: string;
}
/** One pack committed by `importPack`. */
export interface ClueShareImportedPack {
    readonly key: string;
    readonly name: string;
    readonly packId: string;
    readonly members: number;
}
/** One snapshot committed by `importPack`. */
export interface ClueShareImportedSnapshot {
    readonly clueKey: string;
    readonly snapshotId: string;
    readonly fetchedAt: string;
    readonly format: string;
}
/** Result of `importPack`. */
export interface ClueShareImportResult {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly clues: readonly ClueShareImportedClue[];
    readonly packs: readonly ClueShareImportedPack[];
    readonly snapshots: readonly ClueShareImportedSnapshot[];
    /** Local commit failures only (never the sender's export issues). */
    readonly issues: readonly CluepackIssue[];
    /** The exporter's issues, kept separately for the summary UI. */
    readonly manifestIssues: readonly CluepackIssue[];
    /** True only when every local commit step succeeded; sender issues do not make the import partial. */
    readonly complete: boolean;
    /** True when at least one LOCAL archive object could not be committed. */
    readonly partial: boolean;
    /**
     * True when the caller aborted after at least one write. A cancellation
     * before the FIRST write throws; every cancellation after that is returned
     * explicitly. When all writes had already committed, `complete` stays true
     * and the archive is fully applied — the flag only says the abort was
     * observed late, so the caller must not retry (a retry would create a
     * duplicate pack).
     */
    readonly cancelled: boolean;
    /**
     * True whenever `partial` is true: the caller must obtain explicit user
     * acceptance of the committed subset before treating the import as done.
     * A fully committed but late-cancelled import is not partial.
     */
    readonly requiresAcceptance: boolean;
    /** Stable, user-readable failure reasons (duplicates removed). */
    readonly reasons: readonly string[];
}
/**
 * Preview one import: parse + verify the archive, label source availability
 * from the local registry and LOCAL library, and report unresolved/snapshot
 * counts. It NEVER calls a source operation, installs a plugin/CLI, starts
 * authorization or writes to the library.
 * @param deps - service + ZIP limits.
 * @param params - workspace and archive bytes.
 */
export declare function previewImport(deps: ClueShareImportDeps, params: ClueShareImportParams): Promise<ClueShareImportPreview>;
/**
 * Commit one validated archive into the local library.
 *
 * Writes are grouped per clue (clue row → snapshot) and packs come last. A
 * cancellation before the first write throws and touches nothing; a
 * cancellation after a committed write stops at the next item boundary and
 * returns the explicit partial result described in the module header, because
 * S1 has no cross-object transaction to roll the committed rows back.
 * @param deps - service + ZIP limits.
 * @param params - workspace, archive bytes, progress and abort signal.
 */
export declare function importPack(deps: ClueShareImportDeps, params: ClueShareImportParams): Promise<ClueShareImportResult>;
