/**
 * Validation and time normalization for the display metadata snapshot
 * ({@link ClueResourceInfo}) and the clue subtitle.
 *
 * This module is deliberately node-free: host sources, the service, the store
 * and the browser bundle may import it. It owns the ONE bounded shape the core
 * accepts from a source or from `clues.ensure`; unknown keys are dropped and
 * malformed values fail as a typed `invalid-request` instead of reaching the
 * persisted library.
 *
 * Time mapping follows the same rule as the rest of the feature line: a
 * provider value is converted ONLY when it is present. Epoch numbers are
 * interpreted in the unit the caller declares, or auto-detected by magnitude
 * for providers that have used both spellings (seconds < 1e12 <= millis).
 * There is no "now" fallback.
 */
import { type ClueResourceInfo } from './types.ts';
/** Longest display subtitle persisted on a clue. */
export declare const MAX_CLUE_SUBTITLE_LENGTH = 500;
/** Longest person id/name/handle string. */
export declare const MAX_CLUE_PERSON_TEXT = 300;
/** Longest display URL accepted for a person/resource link. */
export declare const MAX_CLUE_INFO_URL = 2048;
/** Longest repository/path display string. */
export declare const MAX_CLUE_INFO_PATH = 4096;
/** Longest label string. */
export declare const MAX_CLUE_INFO_LABEL = 100;
/** Maximum people in one assignees/followers list. */
export declare const MAX_CLUE_INFO_PEOPLE = 50;
/** Maximum labels on one resource. */
export declare const MAX_CLUE_INFO_LABELS = 100;
/** Longest check name/job string (a workflow may prefix a long matrix leg). */
export declare const MAX_CLUE_CHECK_NAME = 300;
/** The epoch unit of a provider number. `auto` picks by magnitude. */
export type ClueInstantUnit = 'auto' | 'ms' | 's';
/**
 * Normalize one provider instant (ISO string, epoch milliseconds or epoch
 * seconds) to an ISO-8601 UTC string.
 *
 * @param value - the provider value; absent/empty/invalid answers undefined.
 * @param unit - the declared epoch unit, or `auto` to pick by magnitude.
 */
export declare function isoInstantOf(value: unknown, unit?: ClueInstantUnit): string | undefined;
/**
 * Validate and copy one display metadata snapshot.
 *
 * Only the public contract fields are retained (no source extensions/tokens);
 * every present field is validated. Absent fields stay absent.
 *
 * @param value - the untrusted value (source result or `clues.ensure` payload).
 * @param what - message prefix (defaults to "clue resource info").
 */
export declare function normalizeClueResourceInfo(value: unknown, what?: string): ClueResourceInfo;
/** Validate one optional snapshot; only `undefined` means absent. */
export declare function optionalClueResourceInfo(value: unknown, what?: string): ClueResourceInfo | undefined;
/**
 * Normalize one display subtitle. An absent subtitle stays absent; a present
 * one is bounded display text.
 */
export declare function normalizeClueSubtitle(value: unknown): string | undefined;
/** Whether two normalized snapshots are structurally identical. */
export declare function sameClueResourceInfo(left: ClueResourceInfo | undefined, right: ClueResourceInfo | undefined): boolean;
