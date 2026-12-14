/**
 * The clue surfaces' non-blocking notice strip (S9 glue).
 *
 * Refused @ inserts, save conflicts and copy failures must be visible where the
 * gesture happened — the composer is outside the clue Tab, so the tab's own
 * inline error line is not enough. This module owns ONE plugin-created status
 * element pinned to the page corner (never a patch of host DOM), announced
 * politely, auto-dismissed, and re-used by every caller so a burst of failures
 * cannot stack a dozen strips.
 *
 * Colors ride the skin tokens (`--dsw-alias-*`), matching every other plugin
 * surface; the text never carries a token, a secret or raw stdout.
 */
/** Remove the strip and its timer (HMR-safe; also the test seam). */
export declare function clearClueNotice(): void;
/**
 * Show one user-visible notice for a few seconds.
 * @param message - already-localized text; never a raw error payload.
 */
export declare function notifyClue(message: string): void;
