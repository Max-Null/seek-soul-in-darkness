/** The two archive modes (mirrors the S7 protocol; no node import). */
export type CluepackMode = 'snapshot' | 'references';
/** One preview row shown on the export confirmation screen. */
export interface ShareExportItemPreview {
    readonly clueId: string;
    readonly title: string;
    readonly sourceId: string;
    readonly typeId: string;
    readonly unresolved?: string;
    readonly snapshotMode: boolean;
}
/** `clues.share.exportPreview` result (metadata only). */
export interface ShareExportPreview {
    readonly mode: CluepackMode;
    readonly fileName: string;
    readonly items: readonly ShareExportItemPreview[];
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
/** One portable-reference row of the export confirmation. */
export interface ShareExportSharedItem {
    readonly clueId: string;
    readonly title: string;
    readonly sourceId: string;
    readonly typeId: string;
    readonly portable: {
        readonly portable: boolean;
        readonly reason?: string;
    };
    readonly unresolved?: string;
    readonly snapshotMode: boolean;
}
/** `clues.share.exportInspect` result. */
export interface ShareExportInspection {
    readonly mode: CluepackMode;
    readonly fileName: string;
    readonly items: readonly ShareExportSharedItem[];
    readonly warnings: readonly string[];
}
/** One import confirmation row. */
export interface ShareImportItemPreview {
    readonly key: string;
    readonly title: string;
    readonly sourceId: string;
    readonly typeId: string;
    readonly portable: boolean;
    readonly snapshot: boolean;
    readonly snapshotFetchedAt?: string;
    readonly willBeUnresolved: boolean;
    readonly unresolvedReason?: string;
}
/** `import-preview` route result. */
export interface ShareImportPreview {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly exportedAt: string;
    readonly packNames: readonly string[];
    readonly packs: readonly {
        readonly key: string;
        readonly name: string;
        readonly members: number;
    }[];
    readonly items: readonly ShareImportItemPreview[];
    readonly missingSources: readonly string[];
    readonly snapshotCount: number;
    readonly unresolvedCount: number;
    readonly warnings: readonly string[];
}
/** One import summary. */
export interface ShareImportResult {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly clues: readonly {
        readonly clueId: string;
        readonly title: string;
        readonly unresolved: boolean;
    }[];
    readonly packs: readonly {
        readonly packId: string;
        readonly name: string;
        readonly members: number;
    }[];
    readonly snapshots: readonly {
        readonly snapshotId: string;
        readonly clueKey: string;
    }[];
    readonly complete: boolean;
    readonly partial: boolean;
    readonly cancelled: boolean;
    readonly requiresAcceptance: boolean;
    readonly reasons: readonly string[];
}
/** One progress frame of either direction. */
export interface ShareProgress {
    readonly phase: string;
    readonly completed: number;
    readonly total: number;
}
/** Result of one archive export (the raw download + its completeness). */
export interface ShareExportResult {
    readonly blob: Blob;
    readonly fileName: string;
    readonly complete: boolean;
    readonly issues: number;
}
/** Route paths (single spelling with S7's exported constant). */
export declare const SHARE_ROUTE_PATHS: {
    readonly exportPreview: "/sidebar/clues/share/export-preview";
    readonly export: "/sidebar/clues/share/export";
    readonly importPreview: "/sidebar/clues/share/import-preview";
    readonly import: "/sidebar/clues/share/import";
};
/** One typed share failure (the wire code stays available to the UI). */
export declare class ShareClientError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
/** Preview one export without touching any source. */
export declare function previewShareExport(input: {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly packIds: readonly string[];
    readonly signal?: AbortSignal;
}): Promise<ShareExportPreview>;
/** Resolve the exact portable references the archive would carry. */
export declare function inspectShareExport(input: {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly packIds: readonly string[];
    readonly signal?: AbortSignal;
}): Promise<ShareExportInspection>;
/**
 * Export the selected packs and hand back the ZIP as a Blob.
 * @param input - workspace, mode, packs and the progress/cancel seams.
 */
export declare function exportShareArchive(input: {
    readonly workspaceId: string;
    readonly mode: CluepackMode;
    readonly packIds: readonly string[];
    readonly signal?: AbortSignal;
    readonly onProgress?: (progress: ShareProgress) => void;
}): Promise<ShareExportResult>;
/** Save one exported archive through a temporary object URL. */
export declare function downloadShareArchive(result: ShareExportResult): void;
/** Preview one archive (raw bytes go straight into the body). */
export declare function previewShareImport(input: {
    readonly workspaceId: string;
    readonly bytes: Uint8Array;
    readonly signal?: AbortSignal;
}): Promise<ShareImportPreview>;
/**
 * Import one archive.
 * @param input - workspace, bytes and the progress/cancel seams.
 */
export declare function importShareArchive(input: {
    readonly workspaceId: string;
    readonly bytes: Uint8Array;
    readonly signal?: AbortSignal;
    readonly onProgress?: (progress: ShareProgress) => void;
}): Promise<ShareImportResult>;
