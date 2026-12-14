/**
 * The local read seam of the clue reference protocol (S5, post-tool revision).
 *
 * The former model-facing clue tools no longer exist: the host exposes one
 * fixed loopback HTTP read route instead (`./agent-read.ts`), and the prompt
 * tells the agent how to call it with `curl`. This module owns the business
 * half that route uses, and nothing else:
 *
 * - one reference must parse to exactly one token (`[[dsh-clue:<id>]]`,
 *   `[[dsh-cluepack:<id>]]` or `[[dsh-clue-snapshot:<id>]]`), reusing the
 *   shared parser in `context/tokens.ts`;
 * - a normal clue token is a LIVE read of the source's CURRENT content. A live
 *   failure is returned as the fixed clue category/message and NEVER falls
 *   back to a stored snapshot;
 * - `commentsCursor` / `parentId` on a clue token dispatch to the comments
 *   reader directly: they page the discussion without re-reading the body;
 * - a live read and a stored snapshot project their `discussion` field. A
 *   legacy snapshot that captured no discussion is explicitly
 *   `status:'not-captured'`, never an empty "no comments" page;
 * - a snapshot token reads exactly that local snapshot (fetch time, creation
 *   time and integrity are explicit), even when its source is gone;
 * - a pack token returns the pack's CURRENT member metadata only — never a
 *   member body — in bounded pages;
 * - the requested workspace must be a registered workspace id. That workspace
 *   is searched first, then the other registered workspaces are scanned
 *   forward with a hard bound, so a stable reference stays readable from
 *   another workspace. The scan is convenience, not an access model.
 *
 * Every failure projected across this seam is a fixed `ClueError` category and
 * a safe message. Unknown transport/store failures collapse to a generic
 * `failed`; raw stdout/stderr, credentials or environment values never enter
 * the value.
 */
import { type ClueToken } from './context/tokens.ts';
import { type ClueAsset, type ClueDiscussionPage, type JsonValue } from './types.ts';
import type { CluesService } from './service.ts';
/** Hard bound of workspaces one read may inspect (primary first). */
export declare const MAX_AGENT_READ_WORKSPACES = 64;
/** Maximum pack member rows returned by one read page. */
export declare const MAX_AGENT_READ_PACK_MEMBERS = 50;
/** Maximum snapshot-metadata rows returned per clue/member page. */
export declare const MAX_AGENT_READ_SNAPSHOTS = 20;
/** The fixed local reader route shared by the host route and the prompt text. */
export declare const CLUE_AGENT_READ_ROUTE_PATH = "/sidebar/agent/clues/read";
/**
 * Whether an address is loopback. Accepts 127/8, `::1`, and the IPv4-mapped
 * spellings Node reports on dual-stack listeners. Used by BOTH the HTTP gate
 * (real peer socket) and the prompt origin check.
 */
export declare function isLoopbackAddress(address: string): boolean;
/** One safe, stable error projection (category + safe message only). */
export interface ClueReaderError {
    readonly category: string;
    readonly message: string;
}
/** One workspace registration the reader may address. */
export interface ClueReaderWorkspace {
    readonly id: string;
    readonly path?: string;
}
/** The host workspace-registry slice this reader consumes (structural). */
export interface ClueReaderRegistry {
    get?(id: string): {
        readonly id?: unknown;
        readonly path?: unknown;
    } | undefined;
    list?(): readonly {
        readonly id?: unknown;
        readonly path?: unknown;
    }[];
}
/** One snapshot metadata row (no body). */
export interface ClueReaderSnapshotMeta {
    readonly snapshotId: string;
    readonly clueId: string;
    readonly format: string;
    readonly fetchedAt: string;
    readonly createdAt: string;
    readonly integrity?: 'verified' | 'unknown';
    readonly sourceVersion?: string;
}
/** One pack member row (metadata only; never a body). */
export interface ClueReaderMember {
    readonly clueId: string;
    readonly token?: string;
    readonly title?: string;
    readonly sourceId?: string;
    readonly typeId?: string;
    readonly unresolved?: boolean;
    readonly missing?: boolean;
    /** Bounded snapshot-metadata page for this member. */
    readonly snapshots?: readonly ClueReaderSnapshotMeta[];
    /** True total for this member, not only this page. */
    readonly snapshotCount?: number;
    readonly snapshotsLimited?: boolean;
    readonly snapshotNextOffset?: number;
}
/** Canonical value of one local read. */
export interface ClueReaderValue {
    readonly status: 'ok' | 'error';
    readonly kind: 'clue' | 'pack' | 'snapshot';
    readonly id: string;
    readonly token?: string;
    readonly workspaceId?: string;
    readonly error?: ClueReaderError;
    readonly title?: string;
    readonly sourceId?: string;
    readonly typeId?: string;
    readonly format?: string;
    readonly freshness?: 'live' | 'snapshot';
    readonly fetchedAt?: string;
    readonly revision?: string;
    readonly text?: string;
    readonly data?: JsonValue;
    readonly assets?: readonly ClueAsset[];
    readonly limited?: boolean;
    readonly nextOffset?: number;
    /**
     * Discussion page carried by a live read, a stored snapshot, or an explicit
     * comments follow-up (`commentsCursor` / `parentId`). A legacy snapshot
     * without captured discussion is explicitly `status: 'not-captured'`.
     */
    readonly discussion?: ClueDiscussionPage;
    /** Requested snapshot-metadata page (clue and pack reads). */
    readonly snapshotOffset?: number;
    readonly snapshots?: readonly ClueReaderSnapshotMeta[];
    /** True snapshot total for this clue (not only this page). */
    readonly snapshotCount?: number;
    readonly snapshotsLimited?: boolean;
    readonly snapshotNextOffset?: number;
    /** The local snapshot index could not be read; never reported as "none". */
    readonly snapshotsUnavailable?: ClueReaderError;
    readonly clueId?: string;
    readonly createdAt?: string;
    readonly integrity?: 'verified' | 'unknown';
    readonly sourceVersion?: string;
    readonly unresolved?: boolean;
    readonly name?: string;
    readonly packRevision?: number;
    readonly memberCount?: number;
    readonly offset?: number;
    readonly limit?: number;
    readonly members?: readonly ClueReaderMember[];
}
/** One read request: a registered workspace scope plus exactly one token. */
export interface ClueReaderRequest {
    readonly workspaceId: string;
    readonly token: ClueToken;
    /** Explicit offset for a pageable live clue read. */
    readonly offset?: number;
    /**
     * Follow-up discussion page cursor. A clue read with this field calls the
     * comments reader directly; the resource body is NOT re-read.
     */
    readonly commentsCursor?: string;
    /**
     * List one comment's replies. A clue read with this field calls the comments
     * reader directly; the resource body is NOT re-read.
     */
    readonly parentId?: string;
    /** Snapshot-metadata page offset (clue and pack reads). */
    readonly snapshotOffset?: number;
}
/** Dependencies of {@link readClueReference}. */
export interface ClueReaderOptions {
    readonly clues: CluesService;
    readonly registry?: ClueReaderRegistry;
    /** The agent session that initiated the read (source approval/route context). */
    readonly sessionId?: string;
    readonly signal?: AbortSignal;
}
/** Parse the fixed request reference; embedded/absent/multiple tokens fail. */
export declare function parseReaderReference(reference: string): ClueToken;
/**
 * Every registered workspace, bounded and de-duplicated in registry order.
 * Exported so the bound itself is directly testable.
 */
export declare function boundedWorkspaceScopes(registry?: ClueReaderRegistry): ClueReaderWorkspace[];
/**
 * Resolve the REQUESTED workspace registration. The input must bind one of the
 * host's registered workspace ids; an unknown id is not a scope.
 */
export declare function requestedWorkspaceScope(registry: ClueReaderRegistry | undefined, workspaceId: string): ClueReaderWorkspace | undefined;
/**
 * Read one parsed reference inside a registered workspace scope.
 *
 * @param request - the validated workspace id, token and optional offset.
 * @param options - the live clue service, registry, session and abort signal.
 * @returns a canonical read value; failures are fixed safe categories.
 */
export declare function readClueReference(request: ClueReaderRequest, options: ClueReaderOptions): Promise<ClueReaderValue>;
