/**
 * S7 integration surface: the `.cluepack` share service and the raw ZIP
 * route handlers S9 registers.
 *
 * Two layers:
 * - {@link installCluesShare} wires the export/import business service into
 *   one Cordis mount and registers the JSON-safe `clues.share.*` methods
 *   (`exportPreview`, `exportInspect`, `exportProgress`, `importPreview`,
 *   `importProgress`, `import`). {@link CluesShareService.dispose} releases
 *   the methods whether the mount effect runs or the caller disposes directly.
 * - {@link createCluesShareRoutes} returns the four raw HTTP handlers. They
 *   carry archive bytes (never JSON-encoded bodies), enforce the fence and a
 *   request-size cap, and forward a cancellation signal derived from the
 *   response connection. S9 mounts each route with `ctx.webServer.register`.
 *
 * Route table (all exact paths, POST only):
 * ```
 * /sidebar/clues/share/export-preview   JSON body → JSON export preview
 * /sidebar/clues/share/export           JSON body → application/zip (download)
 * /sidebar/clues/share/import-preview   ZIP body  → JSON import preview
 * /sidebar/clues/share/import           ZIP body  → JSON import result
 * ```
 *
 * Request shapes (S9 must follow these exactly):
 * - `export-preview` / `export`: JSON body
 *   `{ workspaceId, mode, packIds?, clueIds?, exportId? }`. The export route
 *   reads `exportId` from this body; the preview ignores it.
 * - `import-preview` / `import`: the archive is the RAW request body; the
 *   target workspace cannot also be JSON, so it travels as
 *   `?workspaceId=<id>`. An explicit receiver remap list travels as
 *   `?remap=<encodeURIComponent(JSON.stringify(ClueShareLocatorRemap[]))>`,
 *   and an optional progress id as `?importId=<id>`. Both routes share the
 *   workspace/remap shape; only `import` records progress.
 *
 * The export route accepts an optional `exportId` in its JSON body. When one is
 * present, per-item progress and the terminal outcome (including a
 * `complete:false` partial issue list, e.g. a stale stored snapshot after a
 * failed live read) are readable from `clues.share.exportProgress`, and the ZIP
 * response carries the same complete/issue counters as `x-cluepack-*` headers —
 * a ZIP body alone cannot tell the client that the pack it is downloading is
 * incomplete. The raw import route mirrors this with `importId` and
 * `clues.share.importProgress`.
 *
 * The `clues.share.import` API method accepts a moderate archive as base64 plus
 * the remap list in the JSON body (no URL-length cap) and is meant for small
 * packs and automation; the raw routes remain the transfer path for real
 * archives (the generic JSON dispatcher caps bodies at 1 MiB).
 */
import type { Context, SidebarHttpRequest, SidebarWebRoute } from '../../shared/context-types.ts';
import type { CluesService } from '../service.ts';
import type { ClueErrorCategory } from '../types.ts';
import type { ClueShareExportDeps, ClueShareExportInspection, ClueShareExportParams, ClueShareExportPreview, ClueShareExportProgress, ClueShareExportResult } from './export.ts';
import type { ClueShareImportDeps, ClueShareImportParams, ClueShareImportPreview, ClueShareImportProgress, ClueShareImportResult } from './import.ts';
import type { CluepackIssue } from './manifest.ts';
import type { ZipReadLimits } from './zip.ts';
export * from './export.ts';
export * from './import.ts';
export * from './manifest.ts';
export * from './zip.ts';
/** Default maximum archive accepted by the raw import routes. */
export declare const DEFAULT_MAX_IMPORT_BYTES: number;
/**
 * Default maximum decoded archive accepted by the `clues.share.importPreview`
 * API method.
 *
 * The generic `/sidebar/api` dispatcher reads every ordinary JSON body with a
 * 1 MiB cap (`src/wire.ts`), so at most ~768 KiB decoded could ever arrive
 * here. This method deliberately advertises a smaller, actually REACHABLE
 * bound (512 KiB): an archive above it is refused by the method with a
 * pointer at the raw `import-preview` route instead of dying on the
 * dispatcher's generic body limit. Real archives use the raw route.
 */
export declare const DEFAULT_MAX_API_IMPORT_BYTES: number;
/** Options of {@link installCluesShare} (test seams + limits). */
export interface InstallCluesShareOptions {
    readonly now?: () => string;
    readonly zipLimits?: Partial<ZipReadLimits>;
    readonly maxSnapshotBytes?: number;
    /** Finished-archive bound; keep it inside the import route's body cap. */
    readonly maxArchiveBytes?: number;
    readonly maxEntries?: number;
    readonly maxTotalBytes?: number;
    readonly maxManifestBytes?: number;
    readonly maxDiscussionPages?: number;
    readonly maxDiscussionItems?: number;
    readonly maxDiscussionBytes?: number;
    readonly readFileBytes?: (path: string) => Promise<Uint8Array>;
    readonly statFile?: (path: string) => Promise<{
        readonly size: number;
        readonly isFile: boolean;
    }>;
    /** Decoded archive bound of the `clues.share.importPreview` API method. */
    readonly maxApiImportBytes?: number;
}
/**
 * JSON API method names of this surface, for S9 wiring.
 *
 * S9 calls these through the generic typed clue API (`call('clues.share.*')`);
 * this module is node-only, so do NOT import these constants into a client
 * bundle. They exist so the raw-route registration, S9 and tests share one
 * spelling instead of duplicating string literals.
 */
export declare const CLUES_SHARE_API_METHODS: {
    readonly exportPreview: "clues.share.exportPreview";
    readonly exportInspect: "clues.share.exportInspect";
    readonly exportProgress: "clues.share.exportProgress";
    readonly importPreview: "clues.share.importPreview";
    readonly importProgress: "clues.share.importProgress";
    readonly import: "clues.share.import";
};
/**
 * One tracked export as the S9 UI polls it.
 *
 * The raw export route answers with the ZIP only; progress and the terminal
 * partial/complete state must not be dropped (spec §4: per-item progress,
 * failures and an explicit "incomplete" download prompt). A client generates
 * an `exportId`, sends it in the export body, and polls
 * `clues.share.exportProgress`.
 */
export interface ClueShareExportStatus {
    readonly exportId: string;
    readonly updatedAt: string;
    readonly phase: ClueShareExportProgress['phase'];
    readonly completed: number;
    readonly total: number;
    readonly key?: string;
    readonly status?: 'ok' | 'issue';
    readonly reason?: string;
    /** True once the export settled (an outcome or a failure is present). */
    readonly done: boolean;
    /** Present when the archive was produced; `complete:false` marks a partial download. */
    readonly outcome?: {
        readonly complete: boolean;
        readonly fileName: string;
        readonly issues: readonly CluepackIssue[];
        readonly stats: ClueShareExportResult['stats'];
    };
    /** Present when the export failed or was cancelled before producing bytes. */
    readonly failure?: {
        readonly category: ClueErrorCategory;
        readonly message: string;
    };
}
/** One tracked import as the S9 UI polls it (symmetric with the export status). */
export interface ClueShareImportStatus {
    readonly importId: string;
    readonly updatedAt: string;
    readonly phase: ClueShareImportProgress['phase'];
    readonly completed: number;
    readonly total: number;
    readonly key?: string;
    readonly status?: 'ok' | 'issue';
    readonly reason?: string;
    readonly done: boolean;
    /** Present when the import settled; `partial:true` requires explicit acceptance. */
    readonly outcome?: {
        readonly complete: boolean;
        readonly partial: boolean;
        readonly cancelled: boolean;
        readonly requiresAcceptance: boolean;
        readonly clues: number;
        readonly packs: number;
        readonly snapshots: number;
        readonly issues: readonly CluepackIssue[];
        readonly manifestIssues: readonly CluepackIssue[];
        readonly reasons: readonly string[];
    };
    /** Present when the import failed or was cancelled before the first write. */
    readonly failure?: {
        readonly category: ClueErrorCategory;
        readonly message: string;
    };
}
/** Bounded, in-memory import progress channel shared by the routes and the API. */
export interface CluesShareImportProgressStore {
    record: (importId: string, progress: ClueShareImportProgress) => void;
    finish: (importId: string, result: ClueShareImportResult) => void;
    fail: (importId: string, error: unknown) => void;
    read: (importId: string) => ClueShareImportStatus | undefined;
    dispose: () => void;
}
/** Bounded, in-memory export progress channel shared by the routes and the API. */
export interface CluesShareExportProgressStore {
    /** Record one progress event of an in-flight export. */
    record: (exportId: string, progress: ClueShareExportProgress) => void;
    /** Record a produced archive (complete or partial) and its issue list. */
    finish: (exportId: string, result: ClueShareExportResult) => void;
    /** Record a terminal failure/cancellation (the route still throws its envelope). */
    fail: (exportId: string, error: unknown) => void;
    /** Latest known state, or `undefined` for an unknown/expired id. */
    read: (exportId: string) => ClueShareExportStatus | undefined;
    dispose: () => void;
}
/**
 * Create one bounded export progress store. Entries expire after a TTL and the
 * map never grows past `maxEntries` (oldest first), so a client that forgets
 * to poll cannot leak memory.
 * @param options - clock/TTL/bound seams (tests).
 */
export declare function createCluesShareExportProgressStore(options?: {
    readonly now?: () => number;
    readonly ttlMs?: number;
    readonly maxEntries?: number;
}): CluesShareExportProgressStore;
/**
 * Create one bounded import progress store (same eviction/TTL policy as export).
 * @param options - clock/TTL/bound seams (tests).
 */
export declare function createCluesShareImportProgressStore(options?: {
    readonly now?: () => number;
    readonly ttlMs?: number;
    readonly maxEntries?: number;
}): CluesShareImportProgressStore;
/** The share business service returned by {@link installCluesShare}. */
export interface CluesShareService {
    previewExport: (params: ClueShareExportParams) => Promise<ClueShareExportPreview>;
    /** Resolve the exact portable references for the share-confirmation screen. */
    inspectExport: (params: ClueShareExportParams) => Promise<ClueShareExportInspection>;
    exportPack: (params: ClueShareExportParams) => Promise<ClueShareExportResult>;
    previewImport: (params: ClueShareImportParams) => Promise<ClueShareImportPreview>;
    importPack: (params: ClueShareImportParams) => Promise<ClueShareImportResult>;
    /** Progress channel of the raw export route (bounded, in-memory). */
    readonly progress: CluesShareExportProgressStore;
    /** Progress channel of the raw import route (bounded, in-memory). */
    readonly importProgress: CluesShareImportProgressStore;
    /** Releases registered API methods and progress; persisted clue data is untouched. */
    dispose: () => void;
}
/** Concrete services the share layer wraps (exported for S9/tests). */
export interface ClueShareServiceDeps {
    readonly clues: CluesService;
    readonly export?: Omit<ClueShareExportDeps, 'clues'>;
    readonly import?: Omit<ClueShareImportDeps, 'clues'>;
}
/** Route paths of the share surface (single source for S9). */
export declare const CLUES_SHARE_ROUTE_PATHS: {
    readonly exportPreview: "/sidebar/clues/share/export-preview";
    readonly export: "/sidebar/clues/share/export";
    readonly importPreview: "/sidebar/clues/share/import-preview";
    readonly import: "/sidebar/clues/share/import";
};
/** Options of {@link createCluesShareRoutes}. */
export interface CluesShareRouteOptions {
    /**
     * Maximum archive body accepted by the import routes. Defaults to the same
     * shared limit the exporter uses, so an archive this plugin builds is one
     * this route accepts.
     */
    readonly maxImportBytes?: number;
    /** Maximum JSON body accepted by the export/preview routes. */
    readonly maxJsonBytes?: number;
}
/** The raw route handlers of the share surface. */
export interface CluesShareRouteHandlers {
    readonly exportPreview: SidebarWebRoute;
    readonly export: SidebarWebRoute;
    readonly importPreview: SidebarWebRoute;
    readonly import: SidebarWebRoute;
    /** Registration order for `ctx.webServer.register`. */
    readonly routes: readonly SidebarWebRoute[];
}
/** The browser-trust fence every /sidebar route uses. */
export type CluesShareFence = (req: SidebarHttpRequest) => boolean;
/** Optional lifecycle hook of {@link createCluesShareService} (API disposers). */
export interface CreateCluesShareServiceOptions {
    /** Runs once when the service is disposed (releases registered API methods). */
    readonly onDispose?: () => void;
}
/** Create the business service without installing it (tests/S9 seams). */
export declare function createCluesShareService(deps: ClueShareServiceDeps, options?: CreateCluesShareServiceOptions): CluesShareService;
/**
 * Install the share service into one mount.
 *
 * Registers the JSON-safe `clues.share.*` methods on the S1 API seam:
 * previews/inspection/progress plus the moderate-archive JSON import. The
 * byte-carrying export and raw ZIP import stay on the routes from
 * {@link createCluesShareRoutes}, per the S7 integration contract.
 * @param ctx - plugin context (used for lifecycle only).
 * @param clues - the live clue service.
 * @param options - test seams and limits.
 */
export declare function installCluesShare(ctx: Context, clues: CluesService, options?: InstallCluesShareOptions): CluesShareService;
/** The `content-disposition` value of one cluepack download (RFC 5987). */
export declare function cluepackDisposition(fileName: string): string;
/** Build the four raw route handlers. */
export declare function createCluesShareRoutes(share: CluesShareService, fence: CluesShareFence, options?: CluesShareRouteOptions): CluesShareRouteHandlers;
