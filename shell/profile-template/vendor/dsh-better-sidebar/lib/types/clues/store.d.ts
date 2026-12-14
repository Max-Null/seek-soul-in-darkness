import { type Clue, type ClueBinding, type CluePack, type CluePin, type ClueSnapshotContent, type ClueSnapshotMeta } from './types.ts';
/** The authoritative in-memory shape of one workspace's clue library. */
export interface WorkspaceState {
    /** Monotonic revision; incremented on every committed write. */
    revision: number;
    clues: Clue[];
    packs: CluePack[];
    pins: CluePin[];
    bindings: ClueBinding[];
}
/** Result of one committed transaction. */
export interface ClueTransactionResult<T> {
    /** The workspace revision AFTER the commit. */
    revision: number;
    result: T;
}
/** Options of {@link CluesStore}. */
export interface CluesStoreOptions {
    /**
     * The plugin user-data directory. Undefined (no profile home) leaves the
     * store unavailable: every persistence call raises a clear error instead of
     * pretending the library is empty.
     */
    root?: string;
}
/** A fresh, empty workspace library. */
export declare function emptyWorkspaceState(): WorkspaceState;
/**
 * The directory owning one workspace's library.
 *
 * The id is percent-encoded, but `encodeURIComponent` leaves dots untouched:
 * the ids `..` and `.` would then name the workspaces root (or its parent)
 * instead of a child directory, and two workspaces could end up sharing one
 * state file. Escaping every dot before joining, plus the containment check
 * below, keeps each id in exactly one directory under `workspaces/`.
 * @param root - plugin user-data directory.
 * @param workspaceId - host-stable workspace id.
 */
export declare function workspaceStoreDir(root: string, workspaceId: string): string;
/** The state document path of one workspace (exposed for diagnostics/tests). */
export declare function workspaceStatePath(root: string, workspaceId: string): string;
/** The snapshot directory path of one workspace. */
export declare function workspaceSnapshotDir(root: string, workspaceId: string): string;
/**
 * One per-workspace durable library. Instances are cheap; callers normally
 * share the one created by the clues service.
 */
export declare class CluesStore {
    private readonly root;
    /** Per-workspace serial writer chain (settled promises, cleaned up). */
    private readonly queues;
    constructor(options?: CluesStoreOptions);
    /** Whether a storage root is configured. */
    get available(): boolean;
    /** The configured storage root (undefined when unavailable). */
    get rootDir(): string | undefined;
    private rootOrThrow;
    private requireWorkspaceId;
    /**
     * Read one workspace's committed state. A missing document is an empty
     * library (revision 0); a corrupt document is an explicit failure.
     * @param workspaceId - host-stable workspace id.
     */
    read(workspaceId: string): Promise<WorkspaceState>;
    /**
     * Commit one mutation serially and atomically.
     *
     * @param workspaceId - host-stable workspace id.
     * @param expectedRevision - optional CAS baseline (the state revision the
     *   caller based its edit on); a mismatch refuses with `conflict` and leaves
     *   the old document untouched.
     * @param mutate - mutates the freshly read state in place; its return value
     *   is handed back to the caller.
     * @param options - `writeIf` lets a caller inspect the mutation without
     *   committing it: returning false skips the revision bump and the disk
     *   write (the result still carries the current revision). Used by `ensure`
     *   so an unchanged display snapshot is not a write.
     * @returns the committed workspace revision plus the callback's result.
     */
    transact<T>(workspaceId: string, expectedRevision: number | undefined, mutate: (state: WorkspaceState) => T, options?: {
        readonly writeIf?: (result: T) => boolean;
    }): Promise<ClueTransactionResult<T>>;
    /**
     * Snapshot metadata rows of one workspace (newest first is NOT guaranteed;
     * callers order by {@link ClueSnapshotMeta.fetchedAt} when they need it).
     */
    listSnapshots(workspaceId: string): Promise<ClueSnapshotMeta[]>;
    /** Read one snapshot's metadata file only. */
    readSnapshotMeta(workspaceId: string, snapshotId: string): Promise<ClueSnapshotMeta>;
    /** Read one snapshot's content file only (independent of any source). */
    readSnapshotContent(workspaceId: string, snapshotId: string): Promise<ClueSnapshotContent>;
    /** Read one snapshot (metadata + content). */
    readSnapshot(workspaceId: string, snapshotId: string): Promise<{
        meta: ClueSnapshotMeta;
        content: ClueSnapshotContent;
    }>;
    /**
     * Persist one snapshot. Content is written first so a committed metadata
     * row can never point at missing content; both files are atomic.
     *
     * Snapshot ids are caller-visible stable identities: an existing id is
     * refused with `conflict` rather than silently overwriting the earlier
     * import's content/metadata.
     *
     * The existence check and both writes run inside the SAME per-workspace
     * writer queue: two concurrent puts of one id are serialized (otherwise both
     * could pass the check and the later one would silently win), and a failed
     * metadata write removes the content that was already committed, so the id
     * does not become permanently un-retryable.
     */
    putSnapshot(workspaceId: string, meta: ClueSnapshotMeta, content: ClueSnapshotContent): Promise<ClueSnapshotMeta>;
    /** Run one task after every previously queued task of the same workspace. */
    private enqueue;
}
export { parseClueDiscussion, MAX_DISCUSSION_PAGE_ITEMS } from './discussion.ts';
