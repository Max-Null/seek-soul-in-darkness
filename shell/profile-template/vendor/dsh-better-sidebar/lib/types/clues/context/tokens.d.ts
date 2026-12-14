/** The three token kinds. */
export type ClueTokenKind = 'clue' | 'pack' | 'snapshot';
/** One parsed reference token. */
export interface ClueToken {
    readonly kind: ClueTokenKind;
    /** The stable id from S1 (clue / pack / snapshot). */
    readonly id: string;
    /** The exact matched token text. */
    readonly raw: string;
}
/** Opening spellings, one per kind (closed vocabulary). */
export declare const CLUE_TOKEN_PREFIXES: Readonly<Record<ClueTokenKind, string>>;
/** The closing spelling shared by every token. */
export declare const CLUE_TOKEN_SUFFIX = "]]";
/** The maximum title length carried as display metadata. */
export declare const CLUE_TITLE_MAX_CHARS = 200;
/** Whether one id can be serialized without breaking the token boundary. */
export declare function isValidClueReferenceId(id: string): boolean;
/**
 * Serialize one stable reference.
 * @param kind - the reference kind.
 * @param id - the S1 stable id.
 * @returns the exact model-facing token.
 * @throws {ClueError} `invalid-request` when the id cannot be represented.
 */
export declare function serializeClueToken(kind: ClueTokenKind, id: string): string;
/**
 * Serialize one stable reference when the id is representable.
 *
 * This is the tolerant form used by projections (list rows, injection lines,
 * composer candidates): a corrupt stored id must degrade to "no token" instead
 * of throwing in the middle of a multi-row render. Sending paths
 * ({@link serializeClueToken} directly) still fail loudly.
 *
 * @param kind - the reference kind.
 * @param id - the S1 stable id.
 * @returns the exact token, or undefined when the id cannot be represented.
 */
export declare function clueTokenOrUndefined(kind: ClueTokenKind, id: string): string | undefined;
/**
 * Parse a reference that must occupy the whole input (surrounding whitespace
 * is allowed).
 * @param text - candidate text.
 * @returns the token, or undefined when the input is not exactly one token.
 */
export declare function parseClueToken(text: string): ClueToken | undefined;
/**
 * Every reference occurrence in free text, in order.
 * @param text - text possibly carrying reference tokens.
 */
export declare function parseClueTokens(text: string): ClueToken[];
/**
 * Sanitize a human-readable title for display metadata.
 *
 * Control characters collapse to one space, runs of whitespace collapse, and
 * ASCII brackets become their full-width forms so the result can never contain
 * (or break) a reference token. The result is bounded to
 * {@link CLUE_TITLE_MAX_CHARS} code units.
 *
 * @param title - untrusted display title.
 */
export declare function escapeClueTitle(title: string): string;
