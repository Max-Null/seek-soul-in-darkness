import type { JsonValue } from '../../types.ts';
/** A stable JSON text (object keys sorted) used only for cursor signatures. */
export declare function stableJson(value: JsonValue): string;
/** One decoded provider page token. */
export interface CursorPage {
    readonly pageToken: string;
}
/** Encode one provider page token for one scope signature. */
export declare function encodeCursor(scopeSignature: string, pageToken: string): string;
/**
 * Decode one cursor and verify it belongs to the given scope.
 * @throws {ClueError} `invalid-request` for a malformed or foreign cursor.
 */
export declare function decodeCursor(scopeSignature: string, cursor: string): CursorPage;
