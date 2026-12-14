/**
 * The `.cluepack` manifest (formatVersion 2): the single metadata document at
 * the archive root.
 *
 * Layout:
 * ```
 * manifest.json                        ← this module
 * content/<clue-key>.json|.bin         ← one optional snapshot per clue record
 * content/<clue-key>.discussion.json   ← optional v2 discussion beside it
 * ```
 *
 * Design rules pinned here:
 * - `formatVersion` is an INTEGER. This plugin WRITES 2 and still READS 1:
 *   parse preserves the archive's own version so a v1 archive is imported with
 *   v1 semantics (no discussion descriptor) instead of being relabelled.
 *   A version outside `1 | 2` is refused with `unsupported` — the importer
 *   never guesses what a newer field means.
 * - unknown extension keys are IGNORED at every level; the validator copies
 *   only the documented fields, so an untrusted manifest cannot smuggle
 *   arbitrary data into the imported records. A `discussion` descriptor in a
 *   v1 archive is therefore an unknown extension and stays absent.
 * - package keys (`source-1`, `clue-1`, …) only name relationships inside one
 *   archive. They are NOT runtime identities; the importer lets S1 mint local
 *   clue/snapshot ids.
 * - a snapshot descriptor is a per-clue optional field, never a top-level
 *   map; one clue carries at most one snapshot per archive.
 * - no credential-shaped field exists: sources carry an attribution
 *   (plugin/source/name/transport) and clues carry a credential-free portable
 *   locator or an explicit not-portable reason.
 */
import { type ClueErrorCategory, type CluePortableRef, type Locator } from '../types.ts';
import type { SourceTransport } from '../types.ts';
/** The only manifest format identifier this plugin accepts. */
export declare const CLUEPACK_FORMAT = "dsh-cluepack";
/**
 * The manifest format version this plugin WRITES.
 *
 * v2 adds the optional `snapshot.discussion` descriptor (a separate
 * `content/*.discussion.json` entry that preserves the complete document
 * discussion without rewriting the primary body). v1 archives stay readable.
 */
export declare const CLUEPACK_FORMAT_VERSION = 2;
/** Every manifest format version this plugin can READ. */
export declare const CLUEPACK_READABLE_FORMAT_VERSIONS: readonly [1, 2];
/** One manifest format version this plugin can read. */
export type CluepackFormatVersion = (typeof CLUEPACK_READABLE_FORMAT_VERSIONS)[number];
/** Archive path of the manifest. */
export declare const CLUEPACK_MANIFEST_PATH = "manifest.json";
/** Archive path prefix of snapshot payloads. */
export declare const CLUEPACK_CONTENT_PREFIX = "content/";
/** File extension the UI offers for clue packs. */
export declare const CLUEPACK_EXTENSION = ".cluepack";
/** Upper bound of the manifest document itself (defense against a huge JSON entry). */
export declare const MAX_MANIFEST_BYTES: number;
/**
 * Cardinality bounds of the manifest arrays.
 *
 * A manifest is also an import request: every clue becomes one S1 write, and
 * `parseCluepackManifestBytes` only bounds BYTES. A 4 MiB document can hold
 * ~47,000 tiny clue records, which would turn one confirmed import into tens of
 * thousands of full-library transactions. Each array is therefore bounded by
 * S1's own largest object count (a pack holds at most 10,000 members).
 */
export declare const MAX_MANIFEST_SOURCES = 10000;
/** Maximum clue records in one manifest. */
export declare const MAX_MANIFEST_CLUES = 10000;
/** Maximum pack records in one manifest. */
export declare const MAX_MANIFEST_PACKS = 10000;
/** Maximum issue records in one manifest. */
export declare const MAX_MANIFEST_ISSUES = 10000;
/**
 * Maximum nesting depth of a portable locator.
 *
 * Locators are opaque JSON owned by sources, but they are still walked
 * recursively by this validator (and by S1's stable locator key). A deeply
 * nested document would otherwise raise an uncaught `RangeError` (a 500 on the
 * route) instead of the `invalid-request` an untrusted archive deserves.
 */
export declare const MAX_LOCATOR_DEPTH = 64;
/** Whether one export carries live references only or fetched content too. */
export type CluepackMode = 'references' | 'snapshot';
/** One source record (attribution only; credentials never travel). */
export interface CluepackSource {
    /** Package-local key (`source-1`), not a runtime id. */
    readonly key: string;
    /** Stable source id (`builtin.files`, `third.party:docs`). */
    readonly sourceId: string;
    /** Plugin that owns the source, when the exporter knew it. */
    readonly pluginId?: string;
    /** Human-readable source name (not localizable across machines). */
    readonly name?: string;
    readonly transport?: SourceTransport;
    /** Type ids this archive needs from the source. */
    readonly typeIds?: readonly string[];
}
/** One extra binary asset stored beside a snapshot's primary payload. */
export interface CluepackSnapshotAsset {
    /** Archive-relative path under `content/` (validated, never a runtime id). */
    readonly path: string;
    /** How the source exposed the asset. */
    readonly kind: 'download' | 'open';
    /** Media type of the stored bytes. */
    readonly mediaType: string;
    /** Byte length of the asset as stored in the archive. */
    readonly bytes: number;
    /** Lowercase hex SHA-256 of the asset bytes. */
    readonly sha256: string;
}
/**
 * The v2 discussion payload descriptor.
 *
 * The discussion is a SEPARATE JSON entry (never mixed into the primary body),
 * so a raw/binary snapshot keeps its original bytes and the receiver can still
 * validate the discussion independently. The descriptor has the same integrity
 * contract as the primary payload: exact byte count and SHA-256 over the
 * entry's bytes.
 */
export interface CluepackSnapshotDiscussion {
    /** Archive-relative path under `content/` (validated, never a runtime id). */
    readonly path: string;
    /** Byte length of the discussion JSON as stored in the archive. */
    readonly bytes: number;
    /** Lowercase hex SHA-256 of the discussion JSON bytes. */
    readonly sha256: string;
}
/** One snapshot descriptor attached to a clue record. */
export interface CluepackSnapshot {
    /** Archive-relative path under `content/` (validated, never used as a runtime id). */
    readonly path: string;
    /** How the payload is stored: a JSON document or raw original bytes. */
    readonly encoding: 'json' | 'raw';
    /** Media type of the stored payload (e.g. `application/json`). */
    readonly mediaType: string;
    /** The source-declared content format (e.g. `text/markdown`). */
    readonly format: string;
    /** Byte length of the payload as stored in the archive. */
    readonly bytes: number;
    /** Lowercase hex SHA-256 of the payload. */
    readonly sha256: string;
    /** When the source content was fetched. */
    readonly fetchedAt: string;
    /** Source revision/version when one was reported. */
    readonly sourceVersion?: string;
    /**
     * Additional raw assets captured from the same source read (the text body
     * or first asset is the primary payload above). Optional and absent on
     * packs that carry one payload.
     */
    readonly assets?: readonly CluepackSnapshotAsset[];
    /**
     * Complete/offline discussion captured beside the body (v2+). Absent means
     * the sender did not capture a discussion; it never means "no comments".
     */
    readonly discussion?: CluepackSnapshotDiscussion;
}
/** One clue record. */
export interface CluepackClue {
    readonly key: string;
    readonly sourceKey: string;
    readonly typeId: string;
    readonly title: string;
    /** The credential-free reference (or an explicit not-portable reason). */
    readonly portable: CluePortableRef;
    readonly snapshot?: CluepackSnapshot;
}
/** One pack record: an ordered, de-duplicated set of clue keys (never nested). */
export interface CluepackPack {
    readonly key: string;
    readonly name: string;
    readonly members: readonly string[];
}
/** One failure/missing record tied to a package object. */
export interface CluepackIssue {
    readonly target: 'clue' | 'pack';
    readonly key: string;
    /** Fixed clue category when the failure had one (never a raw transport error). */
    readonly category?: ClueErrorCategory;
    /** Stable, user-readable reason. */
    readonly reason: string;
}
/** The complete cluepack manifest (v1 or v2, preserving the archive's own version). */
export interface CluepackManifest {
    readonly formatVersion: CluepackFormatVersion;
    readonly format: typeof CLUEPACK_FORMAT;
    readonly exportedAt: string;
    readonly mode: CluepackMode;
    readonly sources: readonly CluepackSource[];
    readonly clues: readonly CluepackClue[];
    readonly packs: readonly CluepackPack[];
    readonly issues: readonly CluepackIssue[];
}
/**
 * Validate one caller-supplied locator (also used for receiver remaps, which
 * never pass through the manifest reader before reaching S1).
 * @param value - untrusted locator value.
 * @param path - field path for the error message.
 */
export declare function assertLocatorValue(value: unknown, path: string): Locator;
/**
 * Validate one manifest value and return a fresh copy holding only the
 * documented fields.
 * @param value - parsed JSON of `manifest.json` (untrusted).
 */
export declare function parseCluepackManifest(value: unknown): CluepackManifest;
/**
 * Parse manifest JSON text.
 * @param json - raw UTF-8 text of `manifest.json`.
 */
export declare function parseCluepackManifestJson(json: string): CluepackManifest;
/**
 * Parse raw manifest bytes as UTF-8 JSON (the importer's entry point).
 * @param bytes - raw `manifest.json` entry bytes.
 */
export declare function parseCluepackManifestBytes(bytes: Uint8Array): CluepackManifest;
/**
 * Serialize one manifest as pretty UTF-8 JSON.
 * The value is validated first, so a malformed in-memory manifest can never
 * become the manifest.json of a finished archive.
 * @param manifest - the manifest the exporter assembled.
 */
export declare function serializeCluepackManifest(manifest: CluepackManifest): Buffer;
