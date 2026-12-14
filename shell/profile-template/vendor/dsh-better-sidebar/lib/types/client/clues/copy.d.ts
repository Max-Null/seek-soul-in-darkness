/**
 * Shared clue error copy (S9 glue).
 *
 * S1/S2/S3/S4 already sanitize their failures: the wire carries a stable
 * category plus a message that never contains stdout/stderr, tokens or paths.
 * The UI still owes the reader an ACTIONABLE distinction — "authorize the
 * source" is not "install the CLI", and neither is "no results". This module
 * maps the categories that have a concrete next step to localized copy and
 * leaves the rest to the caller's fallback.
 */
import { ClueError } from '../../clues/error.ts';
import type { ClueErrorCategory } from '../../clues/types.ts';
/** Whether a rejected value is the shared clue error class. */
export declare function isClueError(error: unknown): error is ClueError;
/** The category of a rejected clue call, or `failed` for anything else. */
export declare function categoryOf(error: unknown): ClueErrorCategory;
/**
 * Localized next-step copy for the categories that have one.
 * @param category - the stable S1 category.
 * @returns the copy, or undefined to use the caller's fallback.
 */
export declare function clueErrorHint(category: string): string | undefined;
/**
 * One user-visible line for a rejected clue call.
 * @param error - the rejected value.
 * @param fallback - localized copy for a failure with no specific hint.
 */
export declare function clueErrorMessage(error: unknown, fallback: string): string;
