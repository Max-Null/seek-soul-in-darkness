/**
 * Insert a clue / pack reference into the composer draft (S9).
 *
 * The ONE way the clue Tab turns a resource into a stable reference. It uses
 * the host composer's PUBLIC structured-reference verb
 * (`SessionInput.insertReference`) with S5's codec names and S1's stable
 * token:
 *
 * - `source: 'better-sidebar:clues'`, `ref: <clueId>`, `clipboardText: [[dsh-clue:<id>]]`;
 * - `source: 'better-sidebar:packs'`, `ref: <packId>`, `clipboardText: [[dsh-cluepack:<id>]]`.
 *
 * The span is DETECT-projection coordinates, not the clipboard draft: every
 * chip occupies exactly one U+FFFC there. `InputState.occurrences` publishes
 * the bridge, so an append at the document end is folded through
 * `detectOffsetOfDraftEnd`. Passing the clipboard `draft.length` refuses the
 * second insert once a chip exists (the expanded chip text overshoots the
 * detect document).
 *
 * `appearance` is limited to `file` (the only chip slot every composer build
 * renders); the token — not the label — is what the model receives, so a later
 * rename of the resource cannot change an already-inserted reference.
 *
 * A clue chip requires the persisted stable id, so every candidate goes through
 * `clues.ensure` first: inserting is the durable use the S1 contract names.
 * Nothing here sends a message, reads a remote body or writes any other draft
 * field. Failures are reported and leave the draft untouched.
 */
import type { Context } from '../../shared/context-types.ts';
import { type ComposerReference, type ComposerSpan } from '../sidechat/conversation-draft.ts';
/** One chip insertion request. */
export interface ClueInsertRequest {
    readonly kind: 'clue' | 'pack';
    /** The stable S1 id (clue id or pack id). */
    readonly id: string;
    /** Human title for the chip; the token always rides `clipboardText`. */
    readonly title?: string;
}
/** The public reference payload one clue/pack chip carries. */
export type ClueChipReference = ComposerReference;
/** Result of a detect-span addressed chip insert. */
export type ClueChipInsertOutcome = 'inserted' | 'stale' | 'failed';
/**
 * Insert one already-resolved reference chip at a PICK-TIME span (the `@`
 * menu's asynchronous ensure tail). The span is the host's own detect span,
 * so the draft revision CAS is the caller's guard against typing/submission
 * races: a changed draft, a frozen editor or a vanished session answers
 * `stale` and leaves the draft untouched.
 *
 * @param ctx - the client plugin context.
 * @param sessionId - the composer's session.
 * @param reference - the chip payload.
 * @param span - pick-time detect span (host `TokenSpan`).
 * @returns inserted, stale (draft/phase/session moved), or failed.
 */
export declare function insertClueReferenceSpan(ctx: Context, sessionId: string, reference: ClueChipReference, span: ComposerSpan): ClueChipInsertOutcome;
/**
 * Insert one stable reference as a composer chip.
 *
 * @param ctx - the client plugin context.
 * @param sessionId - the composer's session.
 * @param request - the stable id and its kind.
 * @returns whether the draft changed (false = nothing was inserted).
 */
export declare function insertClueReference(ctx: Context, sessionId: string, request: ClueInsertRequest): boolean;
/** Insert a selected excerpt with its stable provenance in one model-facing payload. */
export declare function insertClueSelectionReference(ctx: Context, sessionId: string, request: {
    readonly clueId: string;
    readonly selection: string;
    readonly label?: string;
}): boolean;
/**
 * Insert a whole pack's reference (no ensure: the pack id is already stable).
 * @returns whether the chip landed.
 */
export declare function insertPackReference(ctx: Context, sessionId: string, packId: string, packName: string): boolean;
/** A visible, localized notice sink (the wiring passes `notifyClue`). */
type NoticeSink = (message: string) => void;
/** Install the plugin's visible notice sink (client wiring; HMR replaces it). */
export declare function setClueNoticeSink(sink: NoticeSink | undefined): void;
export {};
