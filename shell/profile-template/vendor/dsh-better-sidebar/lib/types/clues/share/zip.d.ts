/** Default resource limits of one archive read. */
export interface ZipReadLimits {
    /** Maximum number of central-directory entries. */
    readonly maxEntries: number;
    /** Maximum expanded size of one entry, in bytes. */
    readonly maxEntryBytes: number;
    /** Maximum expanded size of all entries together, in bytes. */
    readonly maxTotalBytes: number;
    /** Maximum size of the archive bytes handed to `readZip`. */
    readonly maxArchiveBytes: number;
    /** Maximum byte length of one entry name. */
    readonly maxNameBytes: number;
}
/**
 * The one resource-limit set shared by the reader, the writer and the
 * exporter. Export pre-checks and ZIP assembly use these exact numbers, so an
 * archive this plugin builds is always one this plugin accepts: S1 caps a pack
 * at 10,000 members, and a snapshot-mode export adds one content entry plus
 * the manifest.
 */
export declare const DEFAULT_ZIP_LIMITS: ZipReadLimits;
/** One entry to write. */
export interface ZipEntryInput {
    readonly name: string;
    readonly data: Uint8Array;
    /**
     * Try deflate for this entry. Deflate is only used when it actually shrinks
     * the payload; absent means "try" (metadata and text benefit, binary often
     * does not).
     */
    readonly compress?: boolean;
}
/** One decoded entry. */
export interface ZipEntry {
    readonly name: string;
    readonly data: Uint8Array;
    /** CRC32 the archive recorded for this entry (already verified). */
    readonly crc32: number;
}
/** Options of {@link createZip}. */
export interface ZipWriteOptions {
    /** Modification time recorded in every header (defaults to "now"). */
    readonly modifiedAt?: Date;
    /**
     * Limits the finished archive must respect. Defaults to
     * {@link DEFAULT_ZIP_LIMITS} — the same numbers `readZip` enforces — so the
     * writer cannot build an archive its own reader rejects. A caller that
     * deliberately builds a larger archive for a reader with wider limits must
     * widen them here too.
     */
    readonly limits?: Partial<ZipReadLimits>;
}
/** CRC32 of arbitrary bytes (the value ZIP stores in both headers). */
export declare function crc32(data: Uint8Array): number;
/**
 * Assert that one archive entry name is a safe relative path.
 *
 * This is applied on BOTH sides: the writer refuses to emit a name a reader
 * would have to reject, and the reader refuses anything an attacker wrote by
 * hand. A trailing slash marks a directory entry and is the only empty
 * segment allowed.
 * @param name - the name exactly as it appears in the archive.
 * @param maxNameBytes - byte bound (defaults to the shared limit).
 */
export declare function assertZipEntryName(name: string, maxNameBytes?: number): void;
/**
 * Build one ZIP archive from in-memory entries.
 *
 * The writer enforces the same resource limits the reader enforces (entry
 * count, per-entry size, total expanded size, archive size), and it checks
 * every one of them BEFORE allocating the output buffer: a 200 MiB selection
 * fails with a readable error instead of spiking memory and only failing once
 * the archive is already built.
 * @param entries - payloads to write (names are validated and de-duplicated).
 * @param options - recorded modification time and the limit set.
 * @returns the complete archive bytes.
 */
export declare function createZip(entries: readonly ZipEntryInput[], options?: ZipWriteOptions): Buffer;
/**
 * Read and validate one ZIP archive into memory.
 * @param input - the raw archive bytes (untrusted).
 * @param overrides - stricter limits for one call.
 * @returns every non-directory entry, in central-directory order.
 */
export declare function readZip(input: Uint8Array, overrides?: Partial<ZipReadLimits>): ZipEntry[];
