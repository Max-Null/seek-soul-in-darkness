/**
 * S8 source status derivation — pure, node-free, no probing.
 *
 * One registered clue source, one honest state. The inputs are S1's source
 * descriptor needs (`dependencyIds` + `connectionId`) and S2's sanitized
 * `DependencyStatus` / `ConnectionStatusProjection` DTOs; the output is the
 * state the settings row and the source config page render. This module never
 * calls the runtime — the UI performs the explicit `inspect`/`status` request
 * and feeds the answer in.
 *
 * The approved spec names six user-facing distinctions: missing dependency,
 * incompatible version, not configured, authorization expired, ready and
 * request failed. Three more states are kept explicit instead of being folded
 * into a neighboring bucket (which would mislabel the source):
 * - `unchecked`: no observation has completed yet;
 * - `installing`: S2 reports a live install task;
 * - `not-authorized`: the application is configured, but the connection's
 *   explicit connect/authorize step has not happened (S2's two-step contract;
 *   never conflated with "not configured").
 *
 * `enabled` is a purely presentational preference and deliberately absent
 * from this derivation: a disabled source keeps its dependency/connection
 * configuration and its own row, and its stored @ preference is preserved.
 */
import type { ConnectionStatusProjection, DependencyStatus } from '../../../clues/runtime/types.ts';
/** The state one source row shows. */
export type ClueSourceStatusKind = 'unchecked' | 'missing' | 'incompatible' | 'installing' | 'not-configured' | 'not-authorized' | 'authorizing' | 'auth-expired' | 'request-failed' | 'ready';
/** Everything needed to derive one source's state. */
export interface ClueSourceStatusInput {
    /** Runtime dependencies the source declared (S1 descriptor). */
    readonly dependencyIds?: readonly string[];
    /** Shared connection identity the source rides (S1 descriptor). */
    readonly connectionId?: string;
    /** Connection capability the source cannot work without (S1 descriptor). */
    readonly requiredCapability?: string;
    /** Dependency statuses from `clues.dependencies.inspect` (may be partial). */
    readonly dependencies?: readonly DependencyStatus[];
    /** Connection projections from `clues.connections.status` (may be partial). */
    readonly connections?: readonly ConnectionStatusProjection[];
    /** The status request itself failed (network/wire) — never claim ready. */
    readonly requestFailed?: boolean;
    /** Sanitized one-line reason of that failed request (never raw CLI output). */
    readonly requestFailedDetail?: string;
    /**
     * Whether an explicit observation has completed. An un-inspected source is
     * `unchecked`, NOT ready — an omitted flag is treated as "not observed"
     * (only `true` licenses a ready verdict).
     */
    readonly checked?: boolean;
}
/** One derived state plus the DTO it came from (for the config page details). */
export interface ClueSourceStatus {
    readonly kind: ClueSourceStatusKind;
    readonly dependency?: DependencyStatus;
    readonly connection?: ConnectionStatusProjection;
    /** Sanitized one-line explanation from S2 (never raw CLI output). */
    readonly detail?: string;
}
/**
 * Derive the one state a source row/config page shows.
 * @param input - the source's declared needs plus the sanitized status DTOs.
 * @returns the derived state and the deciding DTO.
 */
export declare function deriveClueSourceStatus(input: ClueSourceStatusInput): ClueSourceStatus;
