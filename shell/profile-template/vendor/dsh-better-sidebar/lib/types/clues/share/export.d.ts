import { type CluesService } from '../service.ts';
import { type DiscussionCaptureLimits } from './discussion.ts';
import { type CluePortableRef } from '../types.ts';
import { type CluepackIssue, type CluepackManifest, type CluepackMode, type CluepackSource } from './manifest.ts';
/**
 * Default upper bound of one snapshot payload (JSON or raw bytes). It is the
 * reader's per-entry bound, so any content the exporter accepts is content the
 * importer accepts.
 */
export declare const DEFAULT_MAX_SNAPSHOT_BYTES: number;
/** Default upper bound of the finished archive (the import route's own cap). */
export declare const DEFAULT_MAX_ARCHIVE_BYTES: number;
/** Default upper bound of one export's archive entries (S1's largest pack + manifest). */
export declare const DEFAULT_MAX_ENTRIES: number;
/** Default upper bound of all expanded content together. */
export declare const DEFAULT_MAX_TOTAL_BYTES: number;
/** Default upper bound of the serialized manifest document. */
export declare const DEFAULT_MAX_MANIFEST_BYTES: number;
/** Everything the exporter needs from the host (tests inject the seams). */
export interface ClueShareExportDeps extends DiscussionCaptureLimits {
    readonly clues: CluesService;
    /** Clock injection (tests); defaults to `new Date().toISOString()`. */
    readonly now?: () => string;
    /** Maximum size of one snapshot payload. */
    readonly maxSnapshotBytes?: number;
    /** Maximum size of the finished archive (defaults to the import route cap). */
    readonly maxArchiveBytes?: number;
    /** Maximum number of archive entries. */
    readonly maxEntries?: number;
    /** Maximum expanded size of all content together. */
    readonly maxTotalBytes?: number;
    /** Maximum size of the serialized manifest. */
    readonly maxManifestBytes?: number;
    /** Raw-byte reader for an asset path (tests). */
    readonly readFileBytes?: (path: string) => Promise<Uint8Array>;
    /** Size + regular-file probe of an asset path (tests). */
    readonly statFile?: (path: string) => Promise<{
        readonly size: number;
        readonly isFile: boolean;
    }>;
}
/** Caller input of one export/preview. */
export interface ClueShareExportParams {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    /** Packs whose members are exported (union, order preserved). */
    readonly packIds?: readonly string[];
    /** Extra clue ids appended after the pack members. */
    readonly clueIds?: readonly string[];
    /** Cancels the operation; no archive is returned once aborted. */
    readonly signal?: AbortSignal;
    /** Per-item progress (UI feedback for snapshot reads). */
    readonly onProgress?: (progress: ClueShareExportProgress) => void;
}
/** One progress notification of an export. */
export interface ClueShareExportProgress {
    readonly phase: 'collect' | 'read' | 'content' | 'archive' | 'done';
    readonly completed: number;
    readonly total: number;
    readonly key?: string;
    readonly status?: 'ok' | 'issue';
    readonly reason?: string;
}
/** One clue as the export confirmation screen shows it (no source access). */
export interface ClueShareExportItemPreview {
    readonly clueId: string;
    readonly title: string;
    readonly sourceId: string;
    readonly typeId: string;
    /** Present when the row is already unresolved locally. */
    readonly unresolved?: string;
    /** Snapshot mode says content will be fetched on confirm. */
    readonly snapshotMode: boolean;
}
/** Result of `previewExport` (pure local metadata). */
export interface ClueShareExportPreview {
    readonly mode: CluepackMode;
    readonly fileName: string;
    readonly items: readonly ClueShareExportItemPreview[];
    readonly packs: readonly {
        readonly packId: string;
        readonly name: string;
        readonly members: number;
    }[];
    readonly warnings: readonly string[];
    readonly totals: {
        readonly clues: number;
        readonly packs: number;
        readonly sources: number;
    };
}
/** Result of `exportPack`. */
export interface ClueShareExportResult {
    /** Suggested download name (`<stem>-<yyyymmdd>.cluepack`). */
    readonly fileName: string;
    /** The complete archive bytes (only returned on success). */
    readonly bytes: Buffer;
    readonly manifest: CluepackManifest;
    readonly mode: CluepackMode;
    /** False when at least one item could not be exported; see `issues`. */
    readonly complete: boolean;
    readonly issues: readonly CluepackIssue[];
    readonly stats: {
        readonly clues: number;
        readonly packs: number;
        readonly sources: number;
        readonly snapshots: number;
        readonly bytes: number;
    };
}
/**
 * One clue as the share-confirmation screen shows it: the EXACT portable
 * reference the archive would carry.
 *
 * Spec §3: "私有资源的 URL／标题本身也可能敏感；导出确认面展示将携带的资源信息,
 * 让用户决定分享范围。" The zero-source-call {@link previewExport} cannot know
 * the source-provided locator, so the UI calls {@link inspectExport} — an
 * explicitly user-triggered, content-free resolution step — before the final
 * confirmation. It never calls `read`.
 */
export interface ClueShareExportSharedItem {
    readonly clueId: string;
    readonly title: string;
    readonly sourceId: string;
    readonly typeId: string;
    /** Exactly what the manifest will carry (or why no address can be shared). */
    readonly portable: CluePortableRef;
    /** The local unresolved reason, when the row is already unresolved. */
    readonly unresolved?: string;
    /** Snapshot mode says content will be fetched after the user confirms. */
    readonly snapshotMode: boolean;
}
/** Result of `inspectExport` (portable references only; no content). */
export interface ClueShareExportInspection {
    readonly mode: CluepackMode;
    readonly fileName: string;
    readonly items: readonly ClueShareExportSharedItem[];
    readonly sources: readonly CluepackSource[];
    readonly warnings: readonly string[];
}
/**
 * Replace lone UTF-16 surrogates with nothing.
 *
 * A pack name is arbitrary text (S1 only bounds its length and trims it), so
 * it may contain an unpaired surrogate. `encodeURIComponent` throws
 * `URIError: URI malformed` on one, which turned a legal long/emoji name into
 * a 500 on the download route. Everything derived from a name is made
 * well-formed here before it reaches an encoder.
 * @param value - possibly ill-formed text.
 */
export declare function wellFormedText(value: string): string;
/**
 * Resolve the EXACT portable references the archive would carry, for the
 * share-confirmation screen.
 *
 * This is the explicit post-preview consent step spec §3 requires: the UI calls
 * it when the user asks "what exactly am I about to share?". It calls the
 * source's `portable` operation per live clue (never `read`), so a private URL
 * or resource identifier is visible BEFORE the user confirms. Failures are
 * per-item reasons, not a failed inspection.
 * @param deps - service + test seams.
 * @param params - workspace/mode/selection.
 */
export declare function inspectExport(deps: ClueShareExportDeps, params: ClueShareExportParams): Promise<ClueShareExportInspection>;
/**
 * Preview one export from LOCAL metadata only: no source read/portable call,
 * no CLI, no network. The UI uses it as the confirmation screen; call
 * {@link inspectExport} next to show the exact portable references.
 * @param deps - service + test seams.
 * @param params - workspace/mode/selection.
 */
export declare function previewExport(deps: ClueShareExportDeps, params: ClueShareExportParams): Promise<ClueShareExportPreview>;
/**
 * Build one `.cluepack` archive.
 *
 * The archive is checked against the SAME limit set the importer enforces
 * (entry count, per-entry size, total expanded bytes, manifest size, archive
 * size). Entry count is pre-checked from the selection; the expanded total is
 * accumulated as each snapshot is captured, so a selection that exceeds it
 * stops BEFORE the next source read instead of holding every payload in
 * memory and only failing after the loop. The finished archive size is left to
 * the writer's exact check: a ZIP can be far smaller than its expanded
 * payloads (deflate text), so comparing expanded bytes with the archive limit
 * would refuse a pack that compresses under the limit.
 *
 * Cancellation and limit overflow throw (there is no bytes result to mistake
 * for a finished pack); per-item failures are reported through `issues` and
 * `complete: false`. In snapshot mode a stored snapshot is the fallback when
 * an unresolved clue has no source or a resolved clue's live read fails.
 * @param deps - service + test seams.
 * @param params - workspace/mode/selection/progress/signal.
 */
export declare function exportPack(deps: ClueShareExportDeps, params: ClueShareExportParams): Promise<ClueShareExportResult>;
